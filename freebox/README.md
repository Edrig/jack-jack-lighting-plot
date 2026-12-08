# Stockage régie sur la Freebox

Un petit serveur (`regie_store.py`, Python sans dépendance) tourne dans une machine virtuelle de la Freebox Ultra. Il sert à deux choses :

- **Les soirées ☁** sont enregistrées sur la Freebox au lieu du dépôt GitHub public. Elles restent chiffrées par leur mot de passe : la Freebox ne voit jamais leur contenu.
- **Les fiches des groupes** arrivent directement, avec leurs PDF ou leurs images : le bouton « 📨 Envoyer à la régie » du formulaire les envoie au serveur. Elles apparaissent dans **📥** sur le plan.

Lire demande la **clé régie**, que seuls tes appareils connaissent. Les groupes peuvent seulement déposer : ils ne voient rien de ce qui est stocké.

## Reverse proxy : Caddy ou Traefik

Le serveur répond sous **`https://bobbycorp.freeboxos.fr/regie/…`**. Le reste du domaine reste libre, par exemple pour Home Assistant. Le préfixe `/regie` est géré par le serveur lui-même : le proxy transmet tel quel, sans réécrire le chemin.

**Les ports 80 et 443 de la box vont déjà à Home Assistant** : ne change pas la redirection de ports, et ne mets pas de second proxy sur la VM. On ajoute seulement une route `/regie` dans le proxy qui sert déjà `bobbycorp.freeboxos.fr`, vers l'adresse de la VM de la Freebox (par exemple `192.168.1.200:8787`). Ce proxy est derrière le Mikrotik, mais il atteint quand même la VM, qui est sur le réseau de la box. Dans ce cas, `<hote>` ci-dessous est l'adresse IP de la VM, et l'étape « Les redirections de ports » ne s'applique pas.

**Add-on « NGINX Home Assistant SSL proxy »** : active `customize`, puis crée `/share/nginx_proxy_default_regie.conf` :

```
location /regie/ {
    client_max_body_size 26m;
    proxy_pass http://192.168.1.200:8787;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

**Caddy** (Caddyfile, bloc du domaine) :

```
bobbycorp.freeboxos.fr {
	handle /regie/* {
		request_body {
			max_size 26MB
		}
		reverse_proxy <hote>:8787
	}
	# … le reste du domaine (Home Assistant, etc.)
}
```

**Traefik** (labels à ajouter au service `regie-store` de la stack) :

```yaml
    labels:
      - traefik.enable=true
      - traefik.http.routers.regie.rule=Host(`bobbycorp.freeboxos.fr`) && PathPrefix(`/regie`)
      - traefik.http.routers.regie.entrypoints=websecure      # nom de ton point d'entrée HTTPS
      - traefik.http.routers.regie.tls.certresolver=le        # nom de ton résolveur Let's Encrypt
      - traefik.http.services.regie.loadbalancer.server.port=8787
```

`<hote>` dépend d'où tourne le proxy :
- **Caddy installé directement sur la VM** : `127.0.0.1`.
- **Caddy ou Traefik dans un conteneur** : mets `regie-store` sur le même réseau Docker que le proxy, et utilise le nom `regie-store`. Ajoute à la stack :
  ```yaml
      networks: [proxy]
  networks:
    proxy:
      external: true
      name: <nom-du-réseau-de-ton-proxy>
  ```
  Retire alors la ligne `ports`, et mets dans `TRUST_PROXY` le sous-réseau de ce réseau (`docker network inspect <nom>`).

## Être prévenu quand une fiche arrive

1. Installe l'appli **ntfy** sur ton téléphone (Android ou iPhone).
2. Choisis un nom de sujet long et impossible à deviner, par exemple `regie-` suivi de 20 caractères au hasard. Sur ntfy.sh, qui connaît le nom du sujet peut lire les notifications.
3. Dans l'appli : **+** → abonne-toi à ce sujet (serveur `ntfy.sh`).
4. Dans Portainer, stack `regie-store` → **Environment variables** : ajoute `NTFY_TOPIC` = ce nom, puis **Update the stack**.

À chaque fiche reçue, tu reçois « 📨 Fiche reçue : Læthera · Jack Jack · 2026-12-12 · 1 document ». Toucher la notification ouvre le plan, et la fiche est dans 📥. La notification ne contient ni le contenu de la fiche ni les documents.

## Option rapide : tu as déjà Docker

Si tu as déjà Docker sur la Freebox (VM) ou sur une autre machine toujours allumée, avec un reverse proxy en HTTPS :

```sh
cd freebox
python3 -c "import secrets;print('REGIE_KEY=' + secrets.token_urlsafe(32))" > .env   # ta clé régie, à garder précieusement
docker compose up -d --build
curl http://127.0.0.1:8787/ping        # → {"ok": true}
```

Ensuite, dans ton reverse proxy (Nginx Proxy Manager, Caddy, Traefik…), crée l'hôte `bobbycorp.freeboxos.fr` vers `http://<machine>:8787`, avec un certificat Let's Encrypt et des envois jusqu'à 26 Mo (Nginx : `client_max_body_size 26m;`).

- **Proxy dans un conteneur** : mets le service sur le même réseau Docker que lui, et retire la ligne `ports`.
- **`TRUST_PROXY`** doit contenir l'adresse de ton proxy. Le serveur s'en sert pour connaître la vraie adresse des visiteurs et appliquer les limites anti-abus par personne, pas à tout le monde à la fois. Par défaut, il accepte les réseaux Docker et le réseau local.
- **Les données** sont dans le volume `regie-data` : pense à le sauvegarder.
- Passe ensuite directement au point 6 « Brancher le site ». Les étapes 2 (nom de domaine) et 3 (ports 80 et 443 vers la machine) restent valables.

## Option Portainer

Rien à construire : la stack utilise l'image officielle Python et télécharge le serveur à une version figée, dont l'empreinte est vérifiée au démarrage.

1. **Portainer → Stacks → Add stack**, nom `regie-store`, **Web editor** : colle le contenu de [`portainer-stack.yml`](portainer-stack.yml).
2. Plus bas, dans **Environment variables**, ajoute `REGIE_KEY` = ta clé régie (32 caractères au hasard, par exemple générée par un gestionnaire de mots de passe). Elle reste dans Portainer, jamais dans le dépôt.
3. **Deploy the stack**, puis ouvre `http://<machine>:8787/ping` : la page doit afficher `{"ok": true}`.
4. Dans ton reverse proxy, fais pointer `https://bobbycorp.freeboxos.fr` vers ce port, avec un certificat Let's Encrypt et des envois jusqu'à 26 Mo.
5. Le petit service `regie-init` donne au démarrage les droits du volume `regie-data` au serveur, puis s'arrête : c'est normal de le voir « exited ».

Le port 8787 ne doit pas être ouvert sur Internet : seul le reverse proxy y accède. Quand le serveur change, je mets à jour le commit et l'empreinte dans `portainer-stack.yml` : il suffit de recoller le fichier et de faire **Update the stack**.

## 1. La machine virtuelle

1. Dans Freebox OS, ouvre **Paramètres de la Freebox → VMs → Ajouter une VM**. Choisis **Debian** (ou DietPi), 1 processeur, 1 Go de mémoire et 8 Go de disque, puis ajoute ta clé SSH.
2. Dans **Paramètres → DHCP → Baux statiques**, donne à la VM une adresse fixe, par exemple `192.168.1.200`.
3. Connecte-toi à la VM et mets-la à jour automatiquement :
   ```sh
   ssh freebox@192.168.1.200
   sudo apt update && sudo apt full-upgrade -y
   sudo apt install -y python3 caddy unattended-upgrades curl
   ```

## 2. Le nom de domaine offert par Free

1. Dans Freebox OS, va dans **Paramètres de la Freebox → Nom de domaine** et crée ton sous-domaine, par exemple `bobbycorp.freeboxos.fr`. Attends la validation de Free, qui peut prendre quelques minutes.
2. Tu n'as pas besoin d'activer le certificat proposé par Free : c'est Caddy, dans la VM, qui obtient son propre certificat. Comme `freeboxos.fr` fait partie de la liste publique des suffixes, chaque abonné a son propre quota Let's Encrypt.
3. Free ne donne qu'un seul sous-domaine par box. S'il sert déjà à l'accès distant de Freebox OS, garde-le : l'accès distant utilise son propre port (par exemple 4xxxx), et le 443 peut aller à la VM.
4. Tu dois avoir une **IPv4 « full-stack »**. Si Free t'a donné une IPv4 partagée, demande la full-stack (gratuite) dans ton espace abonné, rubrique « Ma Freebox ».

## 3. Les redirections de ports

Dans **Paramètres → Gestion des ports**, redirige les ports **TCP 443 et 80** vers `192.168.1.200`. Le port 80 sert seulement à obtenir le certificat HTTPS.

Ton sous-domaine `freeboxos.fr` pointe aussi vers la box en IPv6, et la redirection de ports ne fonctionne qu'en IPv4. Si Caddy n'obtient pas son certificat (« timeout during connect » dans `journalctl -u caddy`), désactive l'IPv6 de la box le temps de la première demande (**Paramètres → Configuration IPv6**), puis réactive-le.

## 4. Le serveur

```sh
sudo mkdir -p /opt/regie
sudo cp regie_store.py /opt/regie/          # copié depuis ce dossier (scp regie_store.py freebox@192.168.1.200:)
python3 -c "import secrets;print(secrets.token_urlsafe(32))"   # → ta clé régie, à garder précieusement
sudo install -m 600 /dev/null /etc/regie-store.env
sudo nano /etc/regie-store.env
```

Contenu de `/etc/regie-store.env` :

```
REGIE_KEY=colle-ici-la-cle-generee
DATA_DIR=/var/lib/regie
ALLOW_ORIGINS=https://edrig.github.io
```

Service `/etc/systemd/system/regie-store.service` :

```ini
[Unit]
Description=Stockage régie (soirées + fiches des groupes)
After=network-online.target

[Service]
EnvironmentFile=/etc/regie-store.env
ExecStart=/usr/bin/python3 /opt/regie/regie_store.py
DynamicUser=yes
StateDirectory=regie
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
NoNewPrivileges=yes
Restart=always

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload && sudo systemctl enable --now regie-store
curl http://127.0.0.1:8787/ping        # → {"ok": true}
```

## 5. HTTPS avec Caddy

`/etc/caddy/Caddyfile` (remplace par ton domaine) :

```
{
	servers {
		timeouts {
			read_header 10s
			read_body 60s
			idle 2m
		}
	}
}

bobbycorp.freeboxos.fr {
	request_body {
		max_size 26MB
	}
	header -Server
	reverse_proxy 127.0.0.1:8787
}
```

```sh
sudo systemctl reload caddy
curl https://bobbycorp.freeboxos.fr/ping   # depuis ton téléphone en 4G → {"ok": true}
```

Caddy obtient et renouvelle le certificat Let's Encrypt tout seul.

## 6. Brancher le site

1. **Les formulaires des groupes** ont besoin de l'adresse : mets-la dans `config.js` à la racine du dépôt, par exemple `window.FBX_URL = 'https://bobbycorp.freeboxos.fr';`. Tu peux aussi me la donner, je m'en occupe. Cette adresse est publique, mais elle ne permet que de déposer.
2. **Sur chacun de tes appareils**, ouvre la barre Soirée, clique sur **☁**, puis dans « 🏠 Freebox » colle l'adresse et la **clé régie** et clique sur **Connecter**. La clé reste sur l'appareil, jamais dans le dépôt.
3. Le bouton **📥** apparaît dans la barre Soirée, avec le nombre de fiches non lues.

## Soirée en direct et accès invités

**Soirée en direct.** Dès qu'une soirée ☁ est ouverte avec la Freebox réglée, chaque modification est enregistrée toute seule, environ 2 secondes après. Les autres appareils ouverts sur la même soirée la reçoivent dans la foulée : ils attendent les nouvelles versions par la route `/soirees/<nom>/wait`. L'indicateur « ● en direct » de la barre Soirée montre l'état ; Ctrl+F enregistre tout de suite. Si deux appareils modifient en même temps, les modifs sont fusionnées : par projecteur, par groupe et par champ. Seul un même élément changé des deux côtés garde la modif la plus récente. Chaque appareil garde son groupe affiché.

**Accès invités.** Dans ☁, la section « 👥 Accès invités » crée un accès temporaire. Tu choisis :
- un nom ;
- une durée, de 6 h à 7 jours ;
- les droits lumière et son : modifier, lire ou aucun.

Le QR code donne à l'invité :
- l'adresse de la Freebox ;
- son jeton ;
- en option, le mot de passe de la soirée.

L'invité n'a accès qu'à cette soirée, jamais aux fiches 📥 ni aux autres soirées, et il ne peut ni créer ni supprimer de soirée. « Retirer » coupe l'accès aussitôt. À l'expiration ou au retrait, la soirée est effacée de son appareil.

Le serveur contrôle tout, lumière et son compris : sur la Freebox, chaque partie d'une soirée est chiffrée à part (format 2). Un invité ne reçoit que les parties qu'il a le droit de voir, et le serveur refuse qu'il écrive une partie sans droit de modification. Les anciennes soirées (un seul bloc chiffré) sont converties toutes seules la première fois que la régie les ouvre ; avant ça, le serveur les refuse aux invités. Les jetons sont gardés hachés dans `users.json`, dans le dossier de données.

**Mise à jour du serveur** : ces deux fonctions demandent la nouvelle version de `regie_store.py`. Avec Portainer, recolle `portainer-stack.yml` puis **Update the stack**. Avec l'ancien serveur, la synchro marche quand même, par vérification toutes les 12 secondes, mais sans accès invités.

## Comptes perso (admin, régie, tech)

Chacun se connecte avec **son identifiant et un code PIN** (4 à 8 chiffres, pavé numérique), au lieu de partager la clé régie.

- **Premier compte** : sur ton appareil qui a la clé régie, panneau ☁ → « 👥 comptes et historique » → « + Nouveau compte ». Crée d'abord le tien avec le rôle **admin**.
- **Rôles** :
  - **admin** : tout, comme la clé régie, plus les comptes et l'historique ;
  - **régie** : les soirées de ses salles (Jack Jack, Toï Toï ou les deux), lumière et son, accès invités, fiches reçues ;
  - **tech** : les soirées de ses salles, avec pour la lumière et pour le son le droit de modifier, de lire ou rien.
- **Connexion** : bouton « 🔑 Régie » → « 👤 Se connecter avec mon compte ». La session dure 30 jours sur l'appareil ; « 🔒 » la ferme.
- **Sécurité** : le code est gardé haché (scrypt) dans `accounts.json`, jamais en clair. Après 10 codes faux de suite, le compte est bloqué : l'admin le débloque (« Modifier ») ou donne un nouveau code. Changer le code ou supprimer le compte ferme ses sessions.
- **Historique** : connexions (et refus), enregistrements de soirée (qui, quelle partie), comptes, invités, avec l'adresse IP. Les 5 000 dernières lignes sont gardées dans `log.jsonl`.
- Les soirées restent chiffrées par leur mot de passe : un compte donne l'accès au serveur, pas le contenu. Le mot de passe de la soirée (ou le trousseau 🔑) reste demandé.
- Les groupes n'ont pas de compte : ils envoient leur fiche par le formulaire, sans connexion.

**Mise à jour** : remplacer `regie_store.py` sur la VM (ou l'image Docker) puis redémarrer le service. Les données actuelles (soirées, invités, fiches) ne bougent pas.

## Sécurité

- **La clé régie** ne doit jamais être dans le dépôt, un mail ou une capture. Pour la changer, modifie `/etc/regie-store.env`, lance `sudo systemctl restart regie-store` et reconnecte tes appareils.
- **Contre les abus** : 10 clés fausses bloquent l'adresse IP pendant 15 minutes. Une adresse IP peut faire 8 envois de formulaire par tranche de 10 minutes, et le serveur en traite 4 à la fois au maximum. Une connexion muette est coupée au bout de 20 secondes. Le serveur n'accepte que des PDF, PNG ou JPEG de 12 Mo maximum, 5 documents par fiche et 25 Mo par envoi. Au-delà de 300 fiches ou de 2 Go, il refuse les nouveaux envois : les groupes passent alors par le mail.
- **Les soirées** sont refusées si elles ne sont pas chiffrées. Chaque enregistrement garde la version précédente dans `/var/lib/regie/soirees/.versions/`, avec les 20 dernières versions par soirée. Une soirée supprimée part aussi dans ce dossier : rien n'est effacé définitivement.
- **Sauvegarde** : copie de temps en temps `/var/lib/regie` sur le disque de la Freebox ou ailleurs.
- **Si la Freebox ou ta connexion tombent**, les groupes peuvent toujours envoyer leur lien par mail, et le plan déjà ouvert sur ton téléphone continue de marcher. La copie de secours GitHub (option dans ☁) permet de rouvrir les soirées depuis n'importe où.

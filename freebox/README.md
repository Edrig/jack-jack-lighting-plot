# Stockage régie sur la Freebox

Un petit serveur (`regie_store.py`, Python sans dépendance) tourne dans une machine virtuelle de la Freebox Ultra. Il sert à deux choses :

- **Les soirées ☁** sont enregistrées sur la Freebox au lieu du dépôt GitHub public. Elles restent chiffrées par leur mot de passe : la Freebox ne voit jamais leur contenu.
- **Les fiches des groupes** arrivent directement, avec leurs PDF ou leurs images : le bouton « 📨 Envoyer à la régie » du formulaire les envoie au serveur. Elles apparaissent dans **📥** sur le plan.

Lire demande la **clé régie**, que seuls tes appareils connaissent. Les groupes peuvent seulement déposer : ils ne voient rien de ce qui est stocké.

## 1. La machine virtuelle

1. Dans Freebox OS, ouvre **Paramètres de la Freebox → VMs → Ajouter une VM**. Choisis **Debian** (ou DietPi), 1 processeur, 1 Go de mémoire et 8 Go de disque, puis ajoute ta clé SSH.
2. Dans **Paramètres → DHCP → Baux statiques**, donne à la VM une adresse fixe, par exemple `192.168.1.50`.
3. Connecte-toi à la VM et mets-la à jour automatiquement :
   ```sh
   ssh freebox@192.168.1.50
   sudo apt update && sudo apt full-upgrade -y
   sudo apt install -y python3 caddy unattended-upgrades curl
   ```

## 2. Le nom de domaine offert par Free

1. Dans Freebox OS, va dans **Paramètres de la Freebox → Nom de domaine** et crée ton sous-domaine, par exemple `regie-gaetan.freeboxos.fr`. Attends la validation de Free, qui peut prendre quelques minutes.
2. Tu n'as pas besoin d'activer le certificat proposé par Free : c'est Caddy, dans la VM, qui obtient son propre certificat. Comme `freeboxos.fr` fait partie de la liste publique des suffixes, chaque abonné a son propre quota Let's Encrypt.
3. Free ne donne qu'un seul sous-domaine par box. S'il sert déjà à l'accès distant de Freebox OS, garde-le : l'accès distant utilise son propre port (par exemple 4xxxx), et le 443 peut aller à la VM.
4. Tu dois avoir une **IPv4 « full-stack »**. Si Free t'a donné une IPv4 partagée, demande la full-stack (gratuite) dans ton espace abonné, rubrique « Ma Freebox ».

## 3. Les redirections de ports

Dans **Paramètres → Gestion des ports**, redirige les ports **TCP 443 et 80** vers `192.168.1.50`. Le port 80 sert seulement à obtenir le certificat HTTPS.

Ton sous-domaine `freeboxos.fr` pointe aussi vers la box en IPv6, et la redirection de ports ne fonctionne qu'en IPv4. Si Caddy n'obtient pas son certificat (« timeout during connect » dans `journalctl -u caddy`), désactive l'IPv6 de la box le temps de la première demande (**Paramètres → Configuration IPv6**), puis réactive-le.

## 4. Le serveur

```sh
sudo mkdir -p /opt/regie
sudo cp regie_store.py /opt/regie/          # copié depuis ce dossier (scp regie_store.py freebox@192.168.1.50:)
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

regie-gaetan.freeboxos.fr {
	request_body {
		max_size 26MB
	}
	header -Server
	reverse_proxy 127.0.0.1:8787
}
```

```sh
sudo systemctl reload caddy
curl https://regie-gaetan.freeboxos.fr/ping   # depuis ton téléphone en 4G → {"ok": true}
```

Caddy obtient et renouvelle le certificat Let's Encrypt tout seul.

## 6. Brancher le site

1. **Les formulaires des groupes** ont besoin de l'adresse : mets-la dans `config.js` à la racine du dépôt, par exemple `window.FBX_URL = 'https://regie-gaetan.freeboxos.fr';`. Tu peux aussi me la donner, je m'en occupe. Cette adresse est publique, mais elle ne permet que de déposer.
2. **Sur chacun de tes appareils**, ouvre la barre Soirée, clique sur **☁**, puis dans « 🏠 Freebox » colle l'adresse et la **clé régie** et clique sur **Connecter**. La clé reste sur l'appareil, jamais dans le dépôt.
3. Le bouton **📥** apparaît dans la barre Soirée, avec le nombre de fiches non lues.

## Sécurité

- **La clé régie** ne doit jamais être dans le dépôt, un mail ou une capture. Pour la changer, modifie `/etc/regie-store.env`, lance `sudo systemctl restart regie-store` et reconnecte tes appareils.
- **Contre les abus** : 10 clés fausses bloquent l'adresse IP pendant 15 minutes. Une adresse IP peut faire 8 envois de formulaire par tranche de 10 minutes, et le serveur en traite 4 à la fois au maximum. Une connexion muette est coupée au bout de 20 secondes. Le serveur n'accepte que des PDF, PNG ou JPEG de 12 Mo maximum, 5 documents par fiche et 25 Mo par envoi. Au-delà de 300 fiches ou de 2 Go, il refuse les nouveaux envois : les groupes passent alors par le mail.
- **Les soirées** sont refusées si elles ne sont pas chiffrées. Chaque enregistrement garde la version précédente dans `/var/lib/regie/soirees/.versions/`, avec les 20 dernières versions par soirée. Une soirée supprimée part aussi dans ce dossier : rien n'est effacé définitivement.
- **Sauvegarde** : copie de temps en temps `/var/lib/regie` sur le disque de la Freebox ou ailleurs.
- **Si la Freebox ou ta connexion tombent**, les groupes peuvent toujours envoyer leur lien par mail, et le plan déjà ouvert sur ton téléphone continue de marcher. La copie de secours GitHub (option dans ☁) permet de rouvrir les soirées depuis n'importe où.

# Chataigne → setlist du plan feu

Chataigne joue la bande son ou la vidéo de chaque morceau (une séquence par morceau ou par perf, avec ses calques audio / vidéo). La setlist suit la séquence en cours et la commande. Rien à installer : la page parle directement à Chataigne.

## Réglages dans Chataigne

1. **Fichier ▸ Préférences ▸ OSC Remote Control** : activé, port **42000** (celui par défaut).
2. Une séquence par morceau. Son nom contient le titre du morceau de la setlist, par exemple « Velvet - Toxic » pour le morceau « Toxic ». La casse, les accents et les numéros devant ne comptent pas.
3. Si tu ajoutes ou renommes des séquences, déconnecte puis reconnecte Chataigne dans la page.

## Dans la page

Sur l'ordinateur où tourne Chataigne, dans Chrome ou Edge : **Setlist ▸ 🎵 Audio / Ableton / Chataigne ▸ Connecter Chataigne**.

- La liste « ✓ / ✗ » montre quelle séquence va avec quel morceau.
- Mode concert : « Top départ » et « Suivant » lancent la séquence du morceau ; en drag show, c'est « ▶ Lancer la perf » (« Perf suivante » met seulement en attente). La case « Suivant / Lancer la perf démarre la séquence » coupe ce comportement.
- Le ▶ / ⏸ de la page met Chataigne en lecture / pause.
- **Forme d'onde** : « 📁 Dossier du show » dans le panneau, choisis une fois le dossier où sont les fichiers audio / vidéo des séquences. La page y retrouve chaque fichier par son nom (sous-dossiers compris) et place sa forme d'onde au bon endroit de chaque séquence. Si le navigateur redemande l'accès, un clic sur « Autoriser » suffit (Chrome propose aussi « Autoriser à chaque visite »). Sinon, « 📎 ou fichiers un par un ». 〰 = forme d'onde prête ; le panneau liste les fichiers introuvables. Le curseur et la position « 1:23 / 3:00 » suivent la lecture de Chataigne.
- Une séquence lancée depuis Chataigne fait passer la page sur son morceau, et le chrono suit la position de la séquence.
- Les autres appareils (régie lumière, son) suivent via la synchro 🔗 de la setlist.

## Si ça ne marche pas

- **« Chataigne non joignable »** : OSC Remote Control activé ? Même port dans la page ? La page doit être ouverte sur le même ordinateur que Chataigne (le navigateur refuse une adresse réseau en http depuis le site en https).
- **Chrome demande l'accès au réseau local** : accepte, c'est la page qui parle à Chataigne sur l'ordinateur.
- **✗ pas de séquence à ce nom** : renomme la séquence pour qu'elle contienne le titre du morceau, puis reconnecte.

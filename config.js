/* Adresse publique du stockage régie sur la Freebox (voir freebox/README.md).
   Vide = pas de Freebox : les formulaires proposent seulement le mail et le partage.
   Exemple : window.FBX_URL = 'https://bobbycorp.freeboxos.fr/regie';   (le nom de domaine offert par Free) */
window.FBX_URL = 'https://bobbycorp.freeboxos.fr/regie';
/* Adresses mail des salles pour le bouton « 📧 Par mail » de la demande régie lumière (#demande sur le plan).
   Vide = le régisseur tape l'adresse lui-même. Exemple : window.REGIE_MAILS = { jj: 'adresse du Jack Jack', tt: 'adresse du Toï Toï' }; */
window.REGIE_MAILS = window.REGIE_MAILS || {};

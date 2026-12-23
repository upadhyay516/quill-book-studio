# Security and privacy

If GitHub shows **Security → Report a vulnerability**, use that private channel. Otherwise contact the maintainer privately through a contact method listed on the [maintainer profile](https://github.com/upadhyay516). If no private channel is available, open a public issue requesting one without disclosing the vulnerability.

Include the affected commit, browser or Node version, impact and a minimal reproduction with invented data. Remove tokens, account details, manuscript excerpts and identifying screenshots.

## Deployment checklist

- Store credentials in server environment settings. Rotate a disclosed credential at the provider and update the deployment.
- Use separate development and production projects. Check that one test account cannot open another account’s book.
- Keep Ollama bound to loopback. Allow only the exact studio origin you control.
- Check the reviewed prompt before sending excerpts to a hosted model.
- Use Razorpay test credentials only. Keep webhook and API secrets separate.
- On shared computers, export a backup and remove local site data after signing out. Check the backup first.

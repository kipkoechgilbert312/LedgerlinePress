# System, Setup, Settings, Security, Profile (v41)

## Settings (the most important: values set here reach the website)
- Data-loss bug fixed: the form loaded only part of the settings. Saving sent the rest as
  empty, which reset them. Affected 38 fields, including the reCAPTCHA keys and site
  verification codes, and switches such as the cookie bar, recipes, paid-view protection and
  CV builder free access. The form now loads every saved setting.
- After a save, the form reloads from the server, so it shows what was stored. Secrets show
  as masked and keep their value unless you type a new one.
- eTIMS password: it was loaded and shown but never saved. It is now saved with the other secrets.
- Six JSON fields are checked before anything is written: withdrawal methods, service payment
  methods, CV section order, organisation links, football API headers and football teams.
  An invalid value is refused with the field's name.
- SMTP port must be a whole number from 1 to 65535.
- Super admins can now save these settings. Previously the check allowed only "admin", so the
  page showed them a form that then failed. The same check is fixed across the admin functions.

## Profile
- A display name that could not be stored was reported as saved. A failed save now shows the
  error and nothing is reported as saved.

## Checked and left as they are
- Security abuse limits: save and load paths and error messages are correct.
- System: health, maintenance mode and version actions report their errors.
- Setup: migrations and the one-click setup show the server's message in full.

## Not restyled in this release
- Settings is still the existing long form. Its values are now correct, but its layout is
  unchanged, so it is a candidate for the same rebuild as the other sections.

## Not verified here
The database and running app are not available here, so these checks were made by reading the
code. Please test: change a reCAPTCHA key and a cookie-bar switch, save, reload, and confirm both
stay; save an invalid JSON field and confirm it is refused; enter an eTIMS password, save,
reload, and confirm it shows as masked; sign in as a super admin and save settings; change your
display name and confirm it appears after a reload.

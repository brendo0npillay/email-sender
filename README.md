# Email Sender: Inspirational Quotes

A Node.js command-line tool that emails a quote of the day from [FavQs](https://favqs.com) to one person or a list of people, using Brevo's SMTP server.

Project brief: http://syllabus.africacode.net/projects/email-inspirational-quote/part-1/

## Requirements

- Node.js 18 or later (uses the built-in `fetch`)
- npm
- A [Brevo](https://www.brevo.com) account with SMTP credentials

## Installation

```bash
git clone https://github.com/Umuzi-org/Brendon-Pillay-952-contentitem-javascript.git
cd Brendon-Pillay-952-contentitem-javascript
npm install
```

## Configuration

Create `src/smtp_secrets.sh` with your Brevo details:

```bash
export SMTP_SERVER=smtp-relay.brevo.com
export SMTP_PORT=587
export SMTP_LOGIN=your_login
export SMTP_PASSWORD=your_smtp_key
```

Load it in your terminal before sending:

```bash
source src/smtp_secrets.sh
```

The file is listed in `.gitignore`, so it isn't committed. `SMTP_LOGIN` is also used as the sender address.

## Usage

### Send to one address

```bash
npm run send_inspiration -- someone@example.com
```

### Send to a list

Create `email_recipients.json` in the project root:

```json
[
  { "email": "first@example.com", "name": "First" },
  { "email": "second@example.com", "name": "Second" }
]
```

A different quote request for each recipient:

```bash
npm run send_inspiration -- email_recipients.json
```

The same quote for everyone:

```bash
npm run send_inspiration -- email_recipients.json --same
```

Notes:

- The JSON file must be in the directory you run the command from. Folder paths are ignored.
- Without `--same`, the list needs at least two recipients.
- FavQs serves a "quote of the day", so separate requests can return the same quote.

## Testing

Tests use [Jasmine](https://jasmine.github.io/), with `fetch` and the mail transporter mocked.

```bash
npm test
```

## Project structure

```
src/
  send_quotes.js    # CLI entry point, validation and sending
  transporter.js    # Nodemailer SMTP setup
spec/
  send_quotes_spec.js
  support/jasmine.mjs
documentation.md    # Original usage notes
```

## License

ISC

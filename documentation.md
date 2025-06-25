# How to use the email sender

## clone the repository

type `git clone https://github.com/Umuzi-org/Brendon-Pillay-952-contentitem-javascript.git`

## change branch

type `git checkout (branch name)`

run `npm i` to install dependencies

## run tests

type `npm t` to run the tests

# How to send emails

## create a file called 'smtp_secrets.sh' in the 'src' folder

populate the file with your details from brevo

```
export SMTP_SERVER=smtp-relay.brevo.com
export SMTP_PORT=(your port)
export SMTP_LOGIN=(your login)
export SMTP_PASSWORD=(your password)
```

## create a file called 'email_recipients.json' in the 'src' folder

populate the file with emails you wish to send to

```
[
    {
        "email": "email1",
        "name": "name1"
    },
    {
        "email": "email2",
        "name": "name2"
    },
    ...
]
```

# How to run in the terminal

type `source src/smtp_secrets.sh` in the terminal

type `npm run send_inspiration ~/email_recipients.json` to send a different email to each email entry

type `npm run send_inspiration ~/email_recipients.json -- --same` to send the exact same email to each entry
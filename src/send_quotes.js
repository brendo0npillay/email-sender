require("dotenv").config();

const transporter = require("./transporter");
const validator = require("validator");
const fs = require("fs");
const path = require("path");

const errorMsg = {
  invalidEmail: "Please enter a valid email in the correct format",
  emptyEmail: "Email cannot be empty, please provide an email",
  invalidJsonFormat: "the format of the json file is invalid",
  nonexistentFile: (file) => `the file: ${file}, does not exist`,
  invalidJson: "the file contains invalid JSON",
};

function validateEmail() {
  if (process.argv.length === 2) {
    throw new Error(errorMsg.emptyEmail);
  }
  return process.argv[2];
}

function emailSender({ email, name = false, data }) {
  const mail = {
    from: process.env.SMTP_LOGIN,
    to: email,
    subject: "A Moment of Inspiration",
    text: `${
      name === false
        ? `"${data.quote.body}" \n- ${data.quote.author}`
        : `Dear ${name},\n"${data.quote.body}" \n- ${data.quote.author}`
    }`,
  };

  transporter.sendMail(mail, (error) => {
    if (error) {
      if (error.message.includes("No recipients defined")) {
        throw new Error(errorMsg.invalidJsonFormat);
      }
      throw error;
    }
    console.log(`email sent to: ${email}`);
  });
}

function testFile(file) {
  const filePath = path.resolve(process.cwd(), file);
  try {
    fs.readFileSync(filePath, "utf8");
  } catch (err) {
    if (err.message.includes("no such file or directory")) {
      throw new Error(errorMsg.nonexistentFile(file));
    }
    throw err;
  }
}

async function sendEmail(recipientEmail) {
  let response;
  let data;

  const args = process.argv.slice(2);

  if (recipientEmail === undefined) {
    recipientEmail = validateEmail();
  }
  if (!recipientEmail) {
    throw new Error(errorMsg.emptyEmail);
  }

  const fileName = args.map((arg) => path.basename(arg));

  if (!args.includes("--same") && recipientEmail.endsWith(".json")) {
    const filePath = path.resolve(process.cwd(), fileName[0]);
    testFile(fileName[0]);
    let file = fs.readFileSync(filePath, "utf-8");
    let mails;
    try {
      mails = JSON.parse(file);
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new Error(errorMsg.invalidJson);
      }
      throw err;
    }

    let allQuotes = [];

    for (let x = 0; x < mails.length; x++) {
      response = await fetch("https://favqs.com/api/qotd");
      data = await response.json();
      allQuotes.push(data);
    }

    data = allQuotes;
  } else {
    response = await fetch("https://favqs.com/api/qotd");
    data = await response.json();
  }

  if (recipientEmail.endsWith(".json")) {
    const filePath = path.resolve(process.cwd(), fileName[0]);
    let file = fs.readFileSync(filePath, "utf-8");
    const mails = JSON.parse(file);
    for (let x = 0; x < mails.length; x++) {
      emailSender({
        email: mails[x].email,
        name: mails[x].name,
        data: data.length > 1 ? data[x] : data,
      });
    }
    return;
  }
  if (!validator.isEmail(recipientEmail)) {
    throw new Error(errorMsg.invalidEmail);
  }

  emailSender({
    email: recipientEmail,
    data: data,
  });
}

module.exports = { sendEmail, errorMsg };

if (require.main === module) {
  sendEmail();
}

const transporter = require("../src/transporter");
const { sendEmail, errorMsg } = require("../src/send_quotes");
const path = require("path");
const fs = require("fs");

describe("sendEmail function", () => {
  let mockTransporter;
  const testEmail = "testmail@test.com";
  const api = "https://favqs.com/api/qotd";

  beforeEach(() => {
    mockTransporter = {
      sendMail: jasmine.createSpy("sendMail"),
    };
    spyOn(transporter, "sendMail").and.callFake(mockTransporter.sendMail);

    global.fetch = jasmine.createSpy("fetch").and.returnValue(
      Promise.resolve({
        json: () =>
          Promise.resolve({
            quote: { body: "Inspiration quote.", author: "Author" },
          }),
      })
    );
  });

  it("Should throw an error if email is empty", async () => {
    await expectAsync(sendEmail("")).toBeRejectedWithError(errorMsg.emptyEmail);
  });

  it("Should throw an error if email is not valid", async () => {
    await expectAsync(sendEmail("invalid")).toBeRejectedWithError(
      errorMsg.invalidEmail
    );
  });

  it("Should call sendMail on successful send", async () => {
    await sendEmail("test@email.com");
    expect(mockTransporter.sendMail).toHaveBeenCalledOnceWith(
      jasmine.objectContaining({
        to: "test@email.com",
        subject: "A Moment of Inspiration",
        text: `"Inspiration quote." \n- Author`,
      }),
      jasmine.any(Function)
    );
  });

  it("Should take in an email from the command line if email is undefined", async () => {
    process.argv.push(testEmail);
    await sendEmail();
    expect(mockTransporter.sendMail).toHaveBeenCalledOnceWith(
      jasmine.objectContaining({
        to: testEmail,
      }),
      jasmine.any(Function)
    );

    process.argv.pop();
  });

  it("Should call fetch on successful send", async () => {
    await sendEmail(testEmail);
    expect(global.fetch).toHaveBeenCalledOnceWith(api);
  });

  it("Should send the same emails to all recipients in a json file if '--same' is included", async () => {
    const testFilePath = path.resolve(__dirname, "test_recipients.json");
    const testRecipients = [
      { email: "recipient1@test.com", name: "John" },
      { email: "recipient2@test.com", name: "Bob" },
    ];

    spyOn(fs, "readFileSync").and.returnValue(JSON.stringify(testRecipients));

    process.argv.push(testFilePath);
    process.argv.push("--same");
    await sendEmail();

    expect(mockTransporter.sendMail).toHaveBeenCalledTimes(
      testRecipients.length
    );
    expect(mockTransporter.sendMail).toHaveBeenCalledWith(
      jasmine.objectContaining({
        to: "recipient1@test.com",
        text: 'Dear John,\n"Inspiration quote." \n- Author',
      }),
      jasmine.any(Function)
    );
    expect(mockTransporter.sendMail).toHaveBeenCalledWith(
      jasmine.objectContaining({
        to: "recipient2@test.com",
        text: 'Dear Bob,\n"Inspiration quote." \n- Author',
      }),
      jasmine.any(Function)
    );

    process.argv.pop();
    process.argv.pop();
  });

  it("Should throw an error if json file doesn't exist", async () => {
    try {
      process.argv.push("~/nonexistent.json");
      await sendEmail();
    } catch (err) {
      expect(err.message).toBe(errorMsg.nonexistentFile("nonexistent.json"));
      process.argv.pop();
    }
  });
});

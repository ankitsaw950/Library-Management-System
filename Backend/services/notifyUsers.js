import cron from "node-cron";
import { Borrow } from "../models/borrow.model.js";
import { User } from "../models/user.model.js";
import { sendEmail } from "../utils/sendEmail.js";

export const notifyUsers = () => {
  cron.schedule("*/30 * * * *", async () => {
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const borrowers = await Borrow.find({
        dueDate: {
          $lt: oneDayAgo,
        },
        returnDate: null,
        notified: false,
      });

      for (const element of borrowers) {
        if (element.user && element.user.email) {
         
          sendEmail({
            email:element.user.email,
            subject: "Book return Reminder ",
            message: `Dear ${element.user.name},\n\nThis is a reminder that the book borrowed by you is due to be returned today.\n\nRegards,\nLibrary Management System`,
          });
            element.notified = true;
            await element.save();
            console.log("Email sent to : ", element.user.email);
        }
      }
    } catch (error) {
        console.log("Error in sending email : ", error);
    }
  });
};

import  express from "express";
import {borrowedBooks,recordBorrowedBook,getBorrowedBooksForAdmin,returnBorrowedBook} from "../Controllers/borrow.controller.js"
import { isAuthenticated, isAuthorized } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/record-borrow-book/:id",isAuthenticated,isAuthorized("Admin"),recordBorrowedBook)

router.get("/borrowed-books-by-users",isAuthenticated,isAuthorized("Admin"),getBorrowedBooksForAdmin)

router.get("/my-borrowed-books",isAuthenticated,borrowedBooks)

router.put("/return-borrowed-book/:bookId",isAuthenticated,isAuthorized("Admin"),returnBorrowedBook)

export default router;
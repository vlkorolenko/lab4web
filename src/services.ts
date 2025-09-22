import { Book, User, IBook, IUser } from "./models";
import { Library } from "./library";

export class LibraryService {
  private bookLibrary: Library<Book>;
  private userLibrary: Library<User>;

  constructor() {
    this.bookLibrary = new Library<Book>("library_books");
    this.userLibrary = new Library<User>("library_users");
  }

  addBook(book: Book): void {
    this.bookLibrary.add(book);
  }


  getBook(id: string): Book | undefined {
    const book = this.bookLibrary.getById(id);
    return book ? Book.fromObject(book) : undefined;
  }


  getAllBooks(): Book[] {
    return this.bookLibrary.findAllWithInstances() as Book[];
  }

  getAvailableBooks(): Book[] {
    return this.bookLibrary.findAll((book) => !book.isBorrowed);
  }

  getBorrowedBooks(): Book[] {
    return this.bookLibrary.findAll((book) => book.isBorrowed);
  }

  addUser(user: User): void {
    this.userLibrary.add(user);
  }

  getUser(id: string): User | undefined {
    const user = this.userLibrary.getById(id);
    return user ? User.fromObject(user) : undefined;
  }

  getAllUsers(): User[] {
      return this.userLibrary.findAllWithInstances() as User[];
  }

  borrowBook(bookId: string, userId: string): boolean {
    const book = this.bookLibrary.getById(bookId);
    const user = this.userLibrary.getById(userId);

    if (!book || !user) {
      return false;
    }

    if (book.isBorrowed) {
      return false;
    }

    if (!user.canBorrow()) {
      return false;
    }

    book.borrow(userId);
    user.borrowBook(bookId);

    this.bookLibrary.update(bookId, book);
    this.userLibrary.update(userId, user);

    return true;
  }

  returnBook(bookId: string): boolean {
    const book = this.bookLibrary.getById(bookId);

    if (!book || !book.isBorrowed || !book.borrowedBy) {
      return false;
    }

    const user = this.userLibrary.getById(book.borrowedBy);
    if (user) {
      user.returnBook(bookId);
      this.userLibrary.update(user.id, user);
    }

    book.return();
    this.bookLibrary.update(bookId, book);

    return true;
  }

  clearAllData(): void {
    this.bookLibrary.clear();
    this.userLibrary.clear();
  }

  getBooksCount(): number {
    return this.bookLibrary.count();
  }

  getUsersCount(): number {
    return this.userLibrary.count();
  }
}

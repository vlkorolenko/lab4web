import { Book, User } from "./models";
import { LibraryService } from "./services";
import { Validation } from "./validation";
import { Modal } from "./modal";

class App {
  private libraryService: LibraryService;
  private bookList: HTMLDivElement;
  private userList: HTMLDivElement;
  private addBookBtn: HTMLButtonElement;
  private addUserBtn: HTMLButtonElement;
  private bookTitleInput: HTMLInputElement;
  private bookAuthorInput: HTMLInputElement;
  private bookYearInput: HTMLInputElement;
  private userNameInput: HTMLInputElement;
  private userEmailInput: HTMLInputElement;

  constructor() {

    this.libraryService = new LibraryService();

    this.bookList = document.getElementById("bookList") as HTMLDivElement;
    this.userList = document.getElementById("userList") as HTMLDivElement;
    this.addBookBtn = document.getElementById(
      "addBookBtn"
    ) as HTMLButtonElement;
    this.addUserBtn = document.getElementById(
      "addUserBtn"
    ) as HTMLButtonElement;
    this.bookTitleInput = document.getElementById(
      "bookTitle"
    ) as HTMLInputElement;
    this.bookAuthorInput = document.getElementById(
      "bookAuthor"
    ) as HTMLInputElement;
    this.bookYearInput = document.getElementById(
      "bookYear"
    ) as HTMLInputElement;
    this.userNameInput = document.getElementById(
      "userName"
    ) as HTMLInputElement;
    this.userEmailInput = document.getElementById(
      "userEmail"
    ) as HTMLInputElement;

    this.initializeEventListeners();
    this.renderBooks();
    this.renderUsers();
  }

  private initializeEventListeners(): void {

    this.addBookBtn.addEventListener("click", () => {
      this.handleAddBook();
    });

    this.addUserBtn.addEventListener("click", () => {
      this.handleAddUser();
    });

    this.bookTitleInput.addEventListener("input", () => {
      this.bookTitleInput.classList.remove("is-invalid");
    });

    this.bookAuthorInput.addEventListener("input", () => {
      this.bookAuthorInput.classList.remove("is-invalid");
    });

    this.bookYearInput.addEventListener("input", () => {
      this.bookYearInput.classList.remove("is-invalid");
    });

    this.userNameInput.addEventListener("input", () => {
      this.userNameInput.classList.remove("is-invalid");
    });

    this.userEmailInput.addEventListener("input", () => {
      this.userEmailInput.classList.remove("is-invalid");
    });
  }

  private handleAddBook(): void {


    const validation = Validation.validateBook(
      this.bookTitleInput.value,
      this.bookAuthorInput.value,
      this.bookYearInput.value
    );

    if (!validation.isValid) {

      if (validation.errors.some((e) => e.includes("Назва"))) {
        this.bookTitleInput.classList.add("is-invalid");
      }
      if (validation.errors.some((e) => e.includes("Автор"))) {
        this.bookAuthorInput.classList.add("is-invalid");
      }
      if (validation.errors.some((e) => e.includes("Рік"))) {
        this.bookYearInput.classList.add("is-invalid");
      }

      Modal.showError(validation.errors.join("<br>"));
      return;
    }

    const newBook = new Book(
      Date.now().toString(),
      this.bookTitleInput.value,
      this.bookAuthorInput.value,
      parseInt(this.bookYearInput.value)
    );

    this.libraryService.addBook(newBook);
    this.renderBooks();


    Modal.showSuccessMessage(`Книгу "${newBook.title}" успішно додано!`);


    setTimeout(() => {
      this.bookTitleInput.value = "";
      this.bookAuthorInput.value = "";
      this.bookYearInput.value = "";
    }, 100);
  }

  private handleAddUser(): void {

    const validation = Validation.validateUser(
      this.userNameInput.value,
      this.userEmailInput.value
    );

    if (!validation.isValid) {

      if (validation.errors.some((e) => e.includes("Ім'я"))) {
        this.userNameInput.classList.add("is-invalid");
      }
      if (validation.errors.some((e) => e.includes("Email"))) {
        this.userEmailInput.classList.add("is-invalid");
      }

      Modal.showError(validation.errors.join("<br>"));
      return;
    }

    const newUser = new User(
      Date.now().toString(),
      this.userNameInput.value,
      this.userEmailInput.value
    );

    this.libraryService.addUser(newUser);
    this.renderUsers();



    Modal.showSuccessMessage(`Користувача "${newUser.name}" успішно додано!`);


    setTimeout(() => {
      this.userNameInput.value = "";
      this.userEmailInput.value = "";
    }, 100);
  }

private renderBooks(): void {
    const books = this.libraryService.getAllBooks();

    if (books.length === 0) {
        this.bookList.innerHTML = '<div class="text-center text-muted">Немає книг у бібліотеці</div>';
        return;
    }

    this.bookList.innerHTML = '';
    books.forEach(book => {
        const bookInstance = book instanceof Book ? book : Book.fromObject(book);
        
        const bookElement = document.createElement('div');
        bookElement.className = 'mb-3 h-100';
        bookElement.innerHTML = `
            <div class="d-flex flex-row align-items-center p-2 bg-light h-100">
                <div class="flex-grow-1 w-25 text-start">
                    <h5 class="card-title">${bookInstance.title}</h5>
                </div>
                <div class="flex-grow-1 w-25 text-start">
                    <p class="card-text">by ${bookInstance.author} (${bookInstance.year})</p>
                </div>
                <div class="flex-grow-1 w-25 text-start">
                    <p class="card-text">
                        <small class="text-${bookInstance.isBorrowed ? 'danger' : 'success'}">
                            ${bookInstance.isBorrowed ? 'Позичена' : 'Доступна'}
                        </small>
                    </p>
                </div>
                <div class="flex-grow-1 text-start">
                    <button class="btn ${bookInstance.isBorrowed ? 'btn-success' : 'btn-primary'} ">
                        ${bookInstance.isBorrowed ? 'Повернути' : 'Позичити'}
                    </button>
                </div>
            </div>
        `;

        const button = bookElement.querySelector('button') as HTMLButtonElement;
        button.addEventListener('click', () => this.handleBorrowReturn(bookInstance.id));

        this.bookList.appendChild(bookElement);
    });
}


  private renderUsers(): void {
    const users = this.libraryService.getAllUsers();

    if (users.length === 0) {
      this.userList.innerHTML =
        '<div class="text-center text-muted">Немає зареєстрованих користувачів</div>';
      return;
    }

    this.userList.innerHTML = "";
    users.forEach((user) => {
      const userElement = document.createElement("div");
      userElement.className = "mb-3";
      userElement.innerHTML = `
                <div class="d-flex flex-row align-items-center justify-content-between bg-light p-2">
                    <div class="flex-grow-1 text-start" style="width: 33.33%;">
                        <h5 class="card-title">${user.name}</h5>
                    </div>
                    <div class="flex-grow-1 text-start" style="width: 33.33%;">
                        <p class="card-text">${user.email}</p>
                    </div>
                    <div class="flex-grow-1 text-start" style="width: 33.33%;">
                        <p class="card-text">ID: ${user.id}</p>
                    </div>
                    <div class="flex-shrink-0 text-start" style="width: 33.33%;">
                        <span class="badge bg-${
                          user.borrowedBooks.length >= 3 ? "danger" : "success"
                        }">
                            Позичено книг: ${user.borrowedBooks.length}/3
                        </span>
                    </div>
                </div>
            `;

      this.userList.appendChild(userElement);
    });
  }

private async handleBorrowReturn(bookId: string): Promise<void> {
    const book = this.libraryService.getBook(bookId);
    if (!book) {
        console.error('Книга не знайдена:', bookId);
        return;
    }

    const bookInstance = book instanceof Book ? book : Book.fromObject(book);

    if (bookInstance.isBorrowed) {
        const success = this.libraryService.returnBook(bookInstance.id);
        if (success) {
            this.renderBooks();
            await Modal.showSuccessMessage(`${bookInstance.getInfo()} has been returned.`);
        }
    } else {
        const userId = await Modal.showBorrowModal(bookInstance.getInfo());
        if (!userId) return;

        const userValidation = Validation.validateUserId(userId);
        if (!userValidation.isValid) {
            Modal.showError(userValidation.errors.join('<br>'));
            return;
        }

        const user = this.libraryService.getUser(userId);
        if (!user) {
            Modal.showError('Користувача з таким ID не знайдено');
            return;
        }

        const userInstance = user instanceof User ? user : User.fromObject(user);

        if (!userInstance.canBorrow()) {
            Modal.showError('Користувач не може позичити більше 3 книг');
            return;
        }

        const success = this.libraryService.borrowBook(bookInstance.id, userInstance.id);
        if (success) {
            this.renderBooks();
            this.renderUsers();
            await Modal.showSuccessMessage(`${bookInstance.getInfo()} has been borrowed by ${userInstance.name}.`);
        } else {
            Modal.showError('Не вдалося позичити книгу');
        }
    }
}
}

document.addEventListener("DOMContentLoaded", () => {
  new App();
});

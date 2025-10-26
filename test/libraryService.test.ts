// @ts-ignore
import { expect } from 'chai';
import { LibraryService } from '../src/services';
import { Book } from '../src/models';
import { User } from '../src/models';
import {beforeEach, describe, it} from "node:test";

describe('LibraryService', () => {
    let libraryService: LibraryService;

    // Ця функція виконується перед кожним тестом (`it`)
    beforeEach(() => {
        // Очищуємо localStorage перед кожним тестом, щоб тести не впливали один на одного
        localStorage.clear();
        // Створюємо новий екземпляр сервісу для кожного тесту
        libraryService = new LibraryService();
    });

    it('повинен правильно створюватися (бути порожнім)', () => {
        expect(libraryService.getBooksCount()).to.equal(0);
        expect(libraryService.getUsersCount()).to.equal(0);
    });

    it('повинен додавати книгу', () => {
        const book = new Book('1', 'The Hobbit', 'J.R.R. Tolkien', 1937);
        libraryService.addBook(book);

        expect(libraryService.getBooksCount()).to.equal(1);
        const retrievedBook = libraryService.getBook('1');
        expect(retrievedBook).to.not.be.undefined;
        expect(retrievedBook?.title).to.equal('The Hobbit');
    });

    it('повинен додавати користувача', () => {
        const user = new User('101', 'John Doe', 'john@example.com');
        libraryService.addUser(user);

        expect(libraryService.getUsersCount()).to.equal(1);
        const retrievedUser = libraryService.getUser('101');
        expect(retrievedUser).to.not.be.undefined;
        expect(retrievedUser?.name).to.equal('John Doe');
    });

    it('повинен дозволяти користувачу позичити доступну книгу', () => {
        const book = new Book('1', 'The Hobbit', 'J.R.R. Tolkien', 1937);
        const user = new User('101', 'John Doe', 'john@example.com');
        libraryService.addBook(book);
        libraryService.addUser(user);

        const success = libraryService.borrowBook('1', '101');
        expect(success).to.be.true;

        const borrowedBook = libraryService.getBook('1');
        expect(borrowedBook?.isBorrowed).to.be.true;
        expect(borrowedBook?.borrowedBy).to.equal('101');

        const userWithBook = libraryService.getUser('101');
        expect(userWithBook?.borrowedBooks).to.include('1');
    });

    it('повинен повертати позичену книгу', () => {
        const book = new Book('1', 'The Hobbit', 'J.R.R. Tolkien', 1937, true, '101');
        const user = new User('101', 'John Doe', 'john@example.com', ['1']);
        libraryService.addBook(book);
        libraryService.addUser(user);

        const success = libraryService.returnBook('1');
        expect(success).to.be.true;

        const returnedBook = libraryService.getBook('1');
        expect(returnedBook?.isBorrowed).to.be.false;
        expect(returnedBook?.borrowedBy).to.be.undefined;

        const userWithoutBook = libraryService.getUser('101');
        expect(userWithoutBook?.borrowedBooks).to.not.include('1');
    });

    it('не повинен дозволяти позичати вже позичену книгу', () => {
        const book = new Book('1', 'The Hobbit', 'J.R.R. Tolkien', 1937, true, '101');
        const user2 = new User('102', 'Jane Smith', 'jane@example.com');
        libraryService.addBook(book);
        libraryService.addUser(user2);

        const success = libraryService.borrowBook('1', '102');
        expect(success).to.be.false;
    });

    it('не повинен дозволяти користувачу позичати більше 3 книг', () => {
        const user = new User('101', 'John Doe', 'john@example.com');
        libraryService.addUser(user);

        // Додаємо 4 книги
        for (let i = 1; i <= 4; i++) {
            const book = new Book(String(i), `Book #${i}`, 'Author', 2000);
            libraryService.addBook(book);
        }

        // Позичаємо перші 3
        expect(libraryService.borrowBook('1', '101')).to.be.true;
        expect(libraryService.borrowBook('2', '101')).to.be.true;
        expect(libraryService.borrowBook('3', '101')).to.be.true;

        // Спроба позичити четверту має провалитися
        const success = libraryService.borrowBook('4', '101');
        expect(success).to.be.false;
    });
});
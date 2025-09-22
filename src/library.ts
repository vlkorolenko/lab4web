import { Book, IBook, User } from "./models";
import { Storage } from "./storage";

export class Library<T extends { id: string }> {
  private items: T[] = [];

  constructor(private storageKey: string) {
    this.loadFromStorage();
    
  }

  add(item: T): void {
    this.items.push(item);
    this.saveToStorage();
  }

  remove(id: string): boolean {
    const initialLength = this.items.length;
    this.items = this.items.filter((item) => item.id !== id);
    const removed = initialLength !== this.items.length;
    if (removed) {
      this.saveToStorage();
    }
    return removed;
  }

  find(predicate: (item: T) => boolean): T | undefined {
    return this.items.find(predicate);
  }

  findAll(predicate?: (item: T) => boolean): T[] {
    if (!predicate) return [...this.items];
    return this.items.filter(predicate);
  }

  update(id: string, updates: Partial<Omit<T, "id">>): boolean {
    const item = this.find((item) => item.id === id);
    if (item) {
      Object.assign(item, updates);
      this.saveToStorage();
      return true;
    }
    return false;
  }

  count(): number {
    return this.items.length;
  }

  getById(id: string): T | undefined {
    return this.items.find((item) => item.id === id);
  }

  exists(id: string): boolean {
    return this.items.some((item) => item.id === id);
  }

  clear(): void {
    this.items = [];
    Storage.remove(this.storageKey);
  }

  private saveToStorage(): void {
    Storage.save(this.storageKey, this.items);
  }

    private loadFromStorage(): void {
        const stored = Storage.load<any[]>(this.storageKey);
        if (stored) {
            this.items = stored.map(item => {
                if (this.storageKey === 'library_books') {
                    return Book.fromObject(item) as unknown as T;
                } else if (this.storageKey === 'library_users') {
                    return User.fromObject(item) as unknown as T;
                }
                return item as T;
            });
        } else {
            this.items = [];
        }
    }

    findAllWithInstances(predicate?: (item: T) => boolean): T[] {
    const items = predicate ? this.items.filter(predicate) : [...this.items];
    
    return items.map(item => {
        if (this.storageKey === 'library_books') {
            return Book.fromObject(item) as unknown as T;
        } else if (this.storageKey === 'library_users') {
            return User.fromObject(item) as unknown as T;
        }
        return item;
    });
  }
}

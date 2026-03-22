console.log("1.")
function fruitsChanges(array) {
    console.log("Initial array: ", [...array]);
    array.pop();
    console.log("Array without last element: ", [...array]);
    array.unshift("pineapple");
    console.log("Array with new first element: ", [...array]);
    array.sort();
    array.reverse();
    console.log("Array in reverse alphabetical order: ", [...array]);
    console.log("Index of apple: ", array.indexOf("apple"));
}
let fruits = ["apple", "banana", "orange", "plum"];
fruitsChanges(fruits);

console.log("2.")
function colorsChanges(array) {
    console.log("Initial array: ", [...array]);
    let longestString = "";
    for (let i = 0; i < array.length; i++) {
        if (array[i].length > longestString.length) {
            longestString = array[i];
        }
    }
    console.log("The longest string: ", longestString);

    let shortestString = array[0];
    for (let i = 0; i < array.length; i++) {
        if (array[i].length < shortestString.length) {
            shortestString = array[i];
        }
    }
    console.log("The shortest string: ", shortestString);

    for (let i = 0; i < array.length; i++) {
        if (array[i] === "blue") {
            array.splice(i, 1);
        }
    }
    console.log("Array without blue: ", [...array]);

    let str = array.join(" , ");
    console.log("New string from array: ", str);
}
let colors = ["red", "green", "blue", "purple"];
colorsChanges(colors);

console.log("3.")
function workersChange(array) {
    console.log("Initial array: ", [...array]);
    array.sort((a, b) => a.name.localeCompare(b.name));
    console.log("Array in alphabetical order: ", [...array]);
    let dev = array.find(item => item.job === "dev");
    console.log("Devs: ", dev);
    let newArray = array.filter(item => item.age !== 34);
    console.log("Array after deleting: ", newArray);
}
let workers = [{name: "John", age: 28, job: "dev"},
    {name: "Linda", age: 34, job: "designer"}, {name: "Karen", age: 22, job: "team lead"}];
workersChange(workers);

console.log("4.")
function studentsChange(array) {
    console.log("Initial array: ", [...array]);
    const indexToRemove = array.findIndex(student => student.name === "Olexiy");
    if (indexToRemove > -1) {
        array.splice(indexToRemove, 1);
    }
    console.log("Array after deleting: ", [...array]);
    array.push({name: "Adele", age: 17, course: 1});
    console.log("An array after adding one student: ", [...array]);
    array.sort((a, b) => b.age - a.age);
    console.log("Array in descendant order: ", [...array]);
    let junior = array.find(item => item.course === 3);
    console.log("Juniors: ", junior);
}
let students = [{name: "John", age: 18, course: 2},
    {name: "Cathy", age: 19, course: 3},
    {name: "Olexiy", age: 20, course: 4}];
studentsChange(students);

console.log("5.")
function numberChange(array) {
    console.log("Initial array: ", [...array]);
    let squared = array.map(item => item*item);
    console.log("An array where each number^2: ", squared);
    let even = array.filter(item => item%2 === 0);
    console.log("An array with even numbers: ", even);
    let result = array.reduce((sum, current) => sum + current, 0);
    console.log("Result: ", result);
    let otherArray = [1, 2, 3, 4, 5];
    array.concat(otherArray);
    console.log("New array: ", [...array]);
    array.splice(0,3);
    console.log("An array without first 3 elements: ", [...array]);
}
let numbers = [12, 4, 77, 52, 8];
numberChange(numbers);

console.log("6.")
function libraryManagement(initialBooks = []) {
    let books = [...initialBooks];

    return {
        addBook(title, author, genre, pages) {
            const newBook = {
                title,
                author,
                genre,
                pages,
                isAvailable: true
            };
            books.push(newBook);
        },

        removeBook(title) {
            books = books.filter(book => book.title !== title);
        },

        findBooksByAuthor(author) {
            return books.filter(book => book.author === author);
        },

        toggleBookAvailability(title, isBorrowed) {
            // const book = books.find(book => book.title === title);
            // if (book) {
            //     book.isAvailable = !isBorrowed;
            // }

            books = books.map(book => {
                if (book.title === title) {
                    book.isAvailable = !isBorrowed;
                }
            return book;})
        },

        sortBooksByPages() {
            books.sort((a, b) => a.pages - b.pages);
            return books;
        },

        getBooksStatistics() {
            const totalBooks = books.length;
            const availableBooks = books.filter(book => book.isAvailable).length;
            const borrowedBooks = totalBooks - availableBooks;
            const totalPages = books.reduce((sum, book) => sum + book.pages, 0);
            const averagePages = totalBooks > 0 ? totalPages / totalBooks : 0;

            return {
                totalBooks,
                availableBooks,
                borrowedBooks,
                averagePages
            };
        },

        displayLibrary() {
            return books;
        }
    };
}


const myLibrary = libraryManagement();

myLibrary.addBook("1984", "George Orwell", "dystopia", 187);
myLibrary.addBook("Animal farm","George Orwell", "dystopia", 113);
myLibrary.addBook("Wuthering Heights", "Emilie Bronte", "romance", 457);

console.log("All books:", myLibrary.displayLibrary());

myLibrary.removeBook("Wuthering Heights");
console.log("All books after deleting: ", myLibrary.displayLibrary());

myLibrary.findBooksByAuthor("George Orwell");
console.log("Found books: ", myLibrary.displayLibrary());


myLibrary.toggleBookAvailability("1984", true);
console.log("All books toggle:", myLibrary.displayLibrary());


console.log("Statistics:", myLibrary.getBooksStatistics());
console.log("Sorting by page:", myLibrary.sortBooksByPages());

console.log("7.")
function otherStudentsChange(object) {
    console.log("Initial object: ", object);
    object.classes = ["JS", "Java", "Node"];
    console.log("An object with new property: ", object);
    delete object.age;
    console.log("Object without age property: ", object);

}
let student = {name: "John", age: 18, course: 2};
otherStudentsChange(student);
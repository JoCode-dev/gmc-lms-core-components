import { createLibrary } from "./composition/createLibrary.js";
import { LibraryError } from "./errors/LibraryError.js";
import { AuthorSearchStrategy } from "./strategies/search/AuthorSearchStrategy.js";
import { IsbnSearchStrategy } from "./strategies/search/IsbnSearchStrategy.js";
import { createSequentialIdGenerator } from "./utils/ids.js";
import { fixedClock, toIsoDate } from "./utils/dates.js";
import { formatMoney } from "./utils/money.js";

const TODAY = new Date("2026-12-30T09:00:00.000Z");
const SIX_WEEKS_AGO = new Date("2026-11-18T09:00:00.000Z");

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function section(title) {
  console.log(`\n=== ${title} ===`);
}

function expectError(action) {
  try {
    action();
  } catch (error) {
    if (error instanceof LibraryError) {
      return error.message;
    }
    throw error;
  }
  throw new Error("Expected a LibraryError.");
}

function printLoan(library, loan) {
  const member = library.membership.requireMember(loan.memberId);
  const book = library.catalog.requireBook(loan.isbn);
  const status = loan.isOverdue ? "EN RETARD" : "en cours";
  console.log(
    `- ${member.name} → « ${book.title} » | emprunt ${toIsoDate(loan.borrowedAt)} | retour ${toIsoDate(loan.dueDate)} | ${status}`,
  );
}

function main() {
  const library = createLibrary({
    clock: fixedClock(TODAY),
    ids: createSequentialIdGenerator("loan"),
  });

  section("Factory — inscription des usagers");
  const aminata = library.registerMember("student", {
    id: "student-aminata",
    name: "Aminata Diallo",
    email: "aminata.diallo@example.com",
  });
  const mamadou = library.registerMember("teacher", {
    id: "teacher-mamadou",
    name: "Mamadou Ndiaye",
    email: "mamadou.ndiaye@example.com",
  });
  const fatou = library.registerMember("staff", {
    id: "staff-fatou",
    name: "Fatou Sow",
    email: "fatou.sow@example.com",
  });

  assert(aminata.role === "student" && aminata.borrowLimit === 3 && aminata.loanDays === 14, "Student policy mismatch.");
  assert(mamadou.role === "teacher" && mamadou.borrowLimit === 10 && mamadou.loanDays === 30, "Teacher policy mismatch.");
  assert(fatou.role === "staff" && fatou.borrowLimit === 5 && fatou.loanDays === 21, "Staff policy mismatch.");
  console.log(`${aminata.name} — ${aminata.role}, plafond ${aminata.borrowLimit}, durée ${aminata.loanDays} jours`);
  console.log(`${mamadou.name} — ${mamadou.role}, plafond ${mamadou.borrowLimit}, durée ${mamadou.loanDays} jours`);
  console.log(`${fatou.name} — ${fatou.role}, plafond ${fatou.borrowLimit}, durée ${fatou.loanDays} jours`);

  const duplicateEmail = expectError(() => {
    library.registerMember("student", {
      name: "Autre Aminata",
      email: "Aminata.Diallo@example.com",
    });
  });
  console.log(`Refus doublon : ${duplicateEmail}`);

  section("Catalogue");
  const books = [
    library.addBook({ isbn: "978-0132350884", title: "Clean Code", author: "Robert C. Martin" }),
    library.addBook({
      isbn: "978-0201633610",
      title: "Design Patterns",
      author: "Erich Gamma et al.",
      copies: 2,
    }),
    library.addBook({ isbn: "978-0134757599", title: "Refactoring", author: "Martin Fowler" }),
    library.addBook({
      isbn: "978-0321125217",
      title: "Domain-Driven Design",
      author: "Eric Evans",
    }),
    library.addBook({
      isbn: "978-0135957059",
      title: "The Pragmatic Programmer",
      author: "David Thomas, Andrew Hunt",
    }),
  ];
  for (const book of books) {
    console.log(`- ${book.title} (${book.availableCopies}/${book.totalCopies} dispo)`);
  }

  section("Strategy — recherche");
  const byTitle = library.searchBooks("design");
  const byAuthor = library.searchBooks("fowler", new AuthorSearchStrategy());
  const byIsbn = library.searchBooks("978-0321", new IsbnSearchStrategy());
  assert(
    byTitle.length === 2 && byTitle.some((book) => book.title === "Design Patterns"),
    "Title search failed.",
  );
  assert(byAuthor.length === 1 && byAuthor[0].title === "Refactoring", "Author search failed.");
  assert(byIsbn.length === 1 && byIsbn[0].title === "Domain-Driven Design", "ISBN search failed.");
  console.log(`Titre « design » : ${byTitle.map((book) => book.title).join(", ")}`);
  console.log(`Auteur « fowler » : ${byAuthor.map((book) => book.title).join(", ")}`);
  console.log(`ISBN « 978-0321 » : ${byIsbn.map((book) => book.title).join(", ")}`);

  section("Emprunts");
  const cleanCode = library.borrowBook(aminata.id, "978-0132350884", TODAY);
  const patterns = library.borrowBook(aminata.id, "978-0201633610", TODAY);
  const refactoring = library.borrowBook(aminata.id, "978-0134757599", TODAY);
  const ddd = library.borrowBook(mamadou.id, "978-0321125217", SIX_WEEKS_AGO);
  const patternsTeacher = library.borrowBook(mamadou.id, "978-0201633610", TODAY);
  const pragmatic = library.borrowBook(fatou.id, "978-0135957059", TODAY);

  assert(toIsoDate(cleanCode.dueDate) === "2027-01-13", "A student loan lasts 14 days.");
  assert(toIsoDate(ddd.dueDate) === "2026-12-18", "A teacher loan lasts 30 days.");
  assert(toIsoDate(pragmatic.dueDate) === "2027-01-20", "A staff loan lasts 21 days.");
  assert(
    library.listBooks().find((book) => book.isbn === "978-0201633610")?.availableCopies === 0,
    "Both pattern copies are out.",
  );

  console.log("Prêts en cours :");
  for (const loan of library.listActiveLoans()) {
    printLoan(library, loan);
  }

  const limitMessage = expectError(() => {
    library.borrowBook(aminata.id, "978-0321125217", TODAY);
  });
  assert(limitMessage.includes("limit"), "The fourth loan must be rejected by the student cap.");
  console.log(`Plafond étudiant : ${limitMessage}`);

  const unavailableMessage = expectError(() => {
    library.borrowBook(mamadou.id, "978-0132350884", TODAY);
  });
  assert(unavailableMessage.includes("not available"), "A book with no copies must be refused.");
  console.log(`Indisponible : ${unavailableMessage}`);

  section("Retour et Strategy — amendes");
  const onTime = library.returnBook(aminata.id, "978-0132350884", TODAY);
  assert(onTime.fine === 0, "An on-time return has no fine.");
  console.log(`Clean Code rendu à temps, amende ${formatMoney(onTime.fine)}.`);

  const lateStudentReturn = library.returnBook(mamadou.id, "978-0321125217", TODAY);
  assert(lateStudentReturn.fine === 1200, "A teacher pays 100 FCFA per late day, 12 days late.");
  console.log(`DDD rendu en retard par l'enseignant, amende ${formatMoney(lateStudentReturn.fine)}.`);

  section("Observer — retards");
  const datedNotices = library.notifyOverdue(TODAY);
  assert(datedNotices.length === 0, "The late teacher loan was already closed.");
  console.log("Aucun prêt actif n'est en retard à la date du jour.");

  const flagged = library.flagAsOverdue(patterns.id);
  console.log(`${flagged.member.name}: ${flagged.message}`);
  assert(
    library.listActiveLoans(aminata.id).some((loan) => loan.id === patterns.id && loan.isOverdue),
    "The flagged loan is visible as overdue.",
  );

  const secondPass = library.notifyOverdue(TODAY);
  assert(secondPass.length === 0, "An overdue notice is delivered once.");
  console.log("Second passage : aucune notification en double.");

  const aminataNotices = library.getNotifications(aminata.id);
  assert(aminataNotices.length === 1, "Aminata received the simulated notice.");
  console.log(`Notifications d'Aminata : ${aminataNotices.join(" | ")}`);

  const lateReturn = library.returnBook(aminata.id, "978-0201633610", new Date("2027-01-20T09:00:00.000Z"));
  assert(lateReturn.fine === 350, "A student pays 50 FCFA per late day, capped at 500.");
  console.log(`Design Patterns rendu 7 jours en retard, amende étudiante ${formatMoney(lateReturn.fine)}.`);

  assert(refactoring.isOverdue === false, "A fresh student loan is not overdue.");
  assert(patternsTeacher.memberId === mamadou.id, "The second patterns copy belongs to the teacher.");

  section("Bilan");
  console.log(
    `${library.listMembers().length} utilisateurs, ${library.listBooks().length} titres, ${library.listActiveLoans().length} prêts actifs.`,
  );
  console.log("Démonstration terminée.");
}

main();

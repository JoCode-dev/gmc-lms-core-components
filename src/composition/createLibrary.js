import { BookFactory } from "../factories/BookFactory.js";
import { MemberFactory } from "../factories/MemberFactory.js";
import { ConsoleNotifier } from "../observers/ConsoleNotifier.js";
import { EventBus } from "../observers/EventBus.js";
import { MemberInbox } from "../observers/MemberInbox.js";
import { InMemoryBookRepository } from "../repositories/InMemoryBookRepository.js";
import { InMemoryLoanRepository } from "../repositories/InMemoryLoanRepository.js";
import { InMemoryMemberRepository } from "../repositories/InMemoryMemberRepository.js";
import { CatalogService } from "../services/CatalogService.js";
import { LibraryFacade } from "../services/LibraryFacade.js";
import { LoanService } from "../services/LoanService.js";
import { MembershipService } from "../services/MembershipService.js";
import { FineStrategyRegistry } from "../strategies/fine/FineStrategyRegistry.js";
import { TitleSearchStrategy } from "../strategies/search/TitleSearchStrategy.js";
import { systemClock } from "../utils/dates.js";
import { createUuidGenerator } from "../utils/ids.js";

/**
 * Composition root. Every collaborator can be replaced through `overrides`,
 * which is how tests inject fakes without changing service code.
 *
 * @param {object} [overrides]
 */
export function createLibrary(overrides = {}) {
  const clock = overrides.clock ?? systemClock;
  const ids = overrides.ids ?? createUuidGenerator();
  const events = overrides.events ?? new EventBus();
  const books = overrides.books ?? new InMemoryBookRepository();
  const members = overrides.members ?? new InMemoryMemberRepository();
  const loans = overrides.loans ?? new InMemoryLoanRepository();
  const memberFactory = overrides.memberFactory ?? new MemberFactory({ ids });
  const bookFactory = overrides.bookFactory ?? new BookFactory();
  const searchStrategy = overrides.searchStrategy ?? new TitleSearchStrategy();
  const fineStrategies = overrides.fineStrategies ?? new FineStrategyRegistry();

  const catalog = new CatalogService({
    books,
    bookFactory,
    events,
    searchStrategy,
    clock,
  });
  const membership = new MembershipService({
    members,
    memberFactory,
    events,
    clock,
  });
  const loanService = new LoanService({
    books,
    members,
    loans,
    events,
    clock,
    ids,
    fineStrategies,
  });

  const inbox = overrides.inbox ?? new MemberInbox({ members });
  events.subscribe("loan.overdue", inbox);

  if (overrides.consoleNotifier !== false) {
    const notifier = overrides.consoleNotifier ?? new ConsoleNotifier();
    events.subscribe("book.added", notifier);
    events.subscribe("member.registered", notifier);
    events.subscribe("loan.opened", notifier);
    events.subscribe("loan.closed", notifier);
    events.subscribe("loan.overdue", notifier);
  }

  return new LibraryFacade({
    catalog,
    membership,
    loans: loanService,
    events,
  });
}

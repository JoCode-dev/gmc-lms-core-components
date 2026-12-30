# Système de gestion de bibliothèque — composants cœur (JS)

Checkpoint GOMYCODE : concevoir les composants cœur d’un LMS en JavaScript, avec modules ES, patterns de conception, utilitaires réutilisables, abstractions proches d’interfaces, et injection de dépendances.

## Lancer

Le gestionnaire de paquets du projet est **pnpm**. Aucune dépendance runtime n’est requise : Node.js 20+ suffit.

```bash
pnpm install
pnpm start
pnpm test
```

`pnpm start` joue un scénario complet : inscription, catalogue, recherche, emprunt, retour, plafond, exemplaire indisponible, amende et notification de retard.

## Organisation

```text
src/
  contracts/       abstractions « interface » vérifiées à l’exécution
  models/          Book, Member, Loan
  factories/       MemberFactory, BookFactory
  strategies/      amendes et recherche
  observers/       EventBus, ConsoleNotifier, MemberInbox
  repositories/    stockage en mémoire, remplaçable
  services/        cas d’usage + façade
  composition/     createLibrary() — racine d’injection
  utils/           dates, ids, validation, monnaie
  index.js         scénario de démonstration
test/              tests Node.js natifs
```

## Patterns

**Factory.** `MemberFactory.create("student" | "teacher" | "staff", data)` choisit la sous-classe. `BookFactory` centralise la création des titres. Le client n’appelle pas `new` sur les classes concrètes.

**Strategy.** Deux familles interchangeables :
- amendes : `StudentFineStrategy`, `StandardFineStrategy`, `StaffFineStrategy`, sélectionnées par `FineStrategyRegistry` ;
- recherche : `TitleSearchStrategy`, `AuthorSearchStrategy`, `IsbnSearchStrategy`.

`LoanService` et `CatalogService` dépendent du contrat (`calculate` / `search`), pas d’une classe précise.

**Observer.** `EventBus` publie `book.added`, `member.registered`, `loan.opened`, `loan.closed` et `loan.overdue`. `ConsoleNotifier` journalise. `MemberInbox` transmet le retard à l’usager, qui conserve l’historique.

## Abstractions et injection

JavaScript n’a pas d’interfaces. Les contrats (`Observer`, `FineStrategy`, `SearchStrategy`, repositories, `Clock`, `IdGenerator`) sont décrits en JSDoc et contrôlés par `assertContract`.

`createLibrary(overrides)` assemble le graphe d’objets. Un test peut injecter une horloge figée, un générateur d’ids séquentiel, un faux registre d’amendes, ou d’autres repositories, sans modifier les services.

## Règles

- Étudiant : 3 livres, 14 jours, 50 FCFA/jour de retard, plafond 500 FCFA.
- Enseignant : 10 livres, 30 jours, 100 FCFA/jour, sans plafond.
- Personnel : 5 livres, 21 jours, 25 FCFA/jour, plafond 250 FCFA.
- Un usager ne peut pas emprunter deux fois le même titre tant qu’il ne l’a pas rendu.
- Un exemplaire sorti du rayon n’est plus empruntable.
- Une notification de retard n’est envoyée qu’une fois par prêt.

```mermaid
classDiagram
  class Member {
    <<abstract>>
    +update(event)
  }
  class Observer {
    <<interface>>
    +update(event)
  }
  class FineStrategy {
    <<interface>>
    +calculate(daysLate)
  }
  class SearchStrategy {
    <<interface>>
    +search(books, query)
  }
  Member <|-- StudentMember
  Member <|-- TeacherMember
  Member <|-- StaffMember
  Member ..|> Observer
  MemberFactory --> Member : create()
  FineStrategyRegistry --> FineStrategy
  LoanService --> FineStrategyRegistry
  CatalogService --> SearchStrategy
  EventBus --> Observer : publish()
  LibraryFacade --> CatalogService
  LibraryFacade --> MembershipService
  LibraryFacade --> LoanService
```

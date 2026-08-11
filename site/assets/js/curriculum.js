/* curriculum.js - the single list of what exists.
 *
 * The dashboard, the progress bars and the review queue all read this. When you
 * add a lesson, add it here too, and add its deck and trace script tags to the
 * pages that need them. There is no directory listing available when the site is
 * opened as a file:// URL, so this list is how the site knows what it has.
 */
window.LAB_CURRICULUM = [
  {
    id: '01',
    title: 'Java foundations',
    state: 'ready',
    blurb: 'How code runs, values versus references, control flow, the call stack, classes, and null.',
    why: 'Everything you read at work is built from these six things. Gaps here are why unfamiliar code feels opaque.',
    lessons: [
      { id: '1.1', title: 'How code actually runs', href: 'lessons/01-1-how-code-runs.html', minutes: 15 },
      { id: '1.2', title: 'Values versus references', href: 'lessons/01-2-values-and-references.html', minutes: 20 },
      { id: '1.3', title: 'Control flow and boundaries', href: 'lessons/01-3-control-flow.html', minutes: 18 },
      { id: '1.4', title: 'Methods and the call stack', href: 'lessons/01-4-call-stack.html', minutes: 22 },
      { id: '1.5', title: 'Classes and objects', href: 'lessons/01-5-classes-and-objects.html', minutes: 20 },
      { id: '1.6', title: 'null, == and .equals', href: 'lessons/01-6-null-and-equals.html', minutes: 25 }
    ]
  },
  { id: '02', title: 'Collections and generics', state: 'todo', blurb: 'List, Set, Map, iteration, generics, Optional, first streams.', why: 'Every DTO, cache and lookup table at work is one of these.', lessons: [] },
  { id: '03', title: 'Data structures', state: 'todo', blurb: 'Arrays, linked lists, stacks, queues, hash maps, trees. Each with an animation.', why: 'Why a HashMap lookup is instant and a list scan is not.', lessons: [] },
  { id: '04', title: 'Algorithms and Big-O', state: 'todo', blurb: 'Searching, sorting, recursion, Big-O with real timings instead of formulas.', why: 'Audit tables that grow forever are a Big-O problem wearing a database costume.', lessons: [] },
  { id: '05', title: 'Spring core and dependency injection', state: 'todo', blurb: 'Beans, the container, why DI exists, shown as without-Spring versus with-Spring.', why: 'The thing you most want to be able to explain out loud.', lessons: [] },
  { id: '06', title: 'Spring Boot and REST', state: 'todo', blurb: 'Controllers, DTOs, JSON, status codes, controller to service to repository.', why: 'The exact shape of the v02 services you support.', lessons: [] },
  { id: '07', title: 'Spring Data JPA', state: 'todo', blurb: 'Entities, repositories, relationships, queries, the persistence lifecycle.', why: 'Users, organizations and credentials are all JPA entities somewhere.', lessons: [] },
  { id: '08', title: 'Spring Security', state: 'todo', blurb: 'Authentication versus authorization, the filter chain, roles, protecting endpoints.', why: 'This is your day job, from the inside.', lessons: [] },
  { id: '09', title: 'Capstone: mini access gateway', state: 'todo', blurb: 'Organizations, users, roles, application grants, audit log. Built step by step.', why: 'Assembling a whole system is how "how do the pieces fit" finally clicks.', lessons: [] },
  { id: '10', title: 'LeetCode 100', state: 'catalog', blurb: '100 problems in 18 patterns. Catalog is browsable now, worked solutions land with this module.', why: 'Interviews, and the pattern recognition that makes new problems feel familiar.', lessons: [] }
];

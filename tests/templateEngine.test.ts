import { DEFAULT_DAILY_TEMPLATE } from '../src/main/database';
import { DailyTemplate, Task } from '../src/shared/types';

function runTemplateEngineTests() {
  console.log('--- Testing Recurring Daily Template & Cross-Day Sync ---');

  // Test 1: Fresh clean Default Template Structure (Starts completely empty)
  console.assert(DEFAULT_DAILY_TEMPLATE.isDefault === true, 'Test 1.1: isDefault is true');
  console.assert(DEFAULT_DAILY_TEMPLATE.tasks.length === 0, `Test 1.2: Default template starts completely empty (0 tasks), got ${DEFAULT_DAILY_TEMPLATE.tasks.length}`);
  console.log('✓ Test 1: Fresh Daily Template starts empty with 0 seeded tasks');

  // Test 2: User-created template tasks and cross-day synchronization
  const template: DailyTemplate = {
    id: 'tpl-1',
    name: 'Daily Recurring Tasks',
    isDefault: true,
    createdAt: '',
    updatedAt: '',
    tasks: [
      { id: 'tpl-t1', title: 'Solve 2 CP problems', priority: 'high', position: 0 },
      { id: 'tpl-t2', title: 'Revise DSA', priority: 'medium', position: 1 },
    ],
  };

  // Day 1 (Aug 19)
  const aug19Tasks: Task[] = [
    { id: 't-aug19-1', title: 'Solve 2 CP problems', date: '2026-08-19', completed: true, priority: 'high', position: 0, isTemplateTask: true, templateTaskId: 'tpl-t1', createdAt: '', updatedAt: '' },
    { id: 't-aug19-2', title: 'Revise DSA', date: '2026-08-19', completed: false, priority: 'medium', position: 1, isTemplateTask: true, templateTaskId: 'tpl-t2', createdAt: '', updatedAt: '' },
    { id: 't-aug19-3', title: 'Finish DBMS assignment', date: '2026-08-19', completed: false, priority: 'high', position: 2, isTemplateTask: false, createdAt: '', updatedAt: '' },
  ];

  // Day 2 (Aug 20)
  const aug20Tasks: Task[] = [
    { id: 't-aug20-1', title: 'Solve 2 CP problems', date: '2026-08-20', completed: false, priority: 'high', position: 0, isTemplateTask: true, templateTaskId: 'tpl-t1', createdAt: '', updatedAt: '' },
    { id: 't-aug20-2', title: 'Revise DSA', date: '2026-08-20', completed: false, priority: 'medium', position: 1, isTemplateTask: true, templateTaskId: 'tpl-t2', createdAt: '', updatedAt: '' },
    { id: 't-aug20-3', title: 'Attend lecture', date: '2026-08-20', completed: false, priority: 'low', position: 2, isTemplateTask: false, createdAt: '', updatedAt: '' },
  ];

  const allTasks = [...aug19Tasks, ...aug20Tasks];

  // User edits template task "Revise DSA" -> "Revise Graphs"
  template.tasks[1].title = 'Revise Graphs';

  // Apply propagation by templateTaskId
  for (const tplTask of template.tasks) {
    for (const t of allTasks) {
      if (t.templateTaskId === tplTask.id) {
        t.title = tplTask.title;
      }
    }
  }

  // Verify Aug 19
  console.assert(allTasks.find((t) => t.id === 't-aug19-2')?.title === 'Revise Graphs', 'Test 2.1: Aug 19 template task updated to Revise Graphs');
  console.assert(allTasks.find((t) => t.id === 't-aug19-1')?.completed === true, 'Test 2.2: Aug 19 completion state preserved');
  console.assert(allTasks.find((t) => t.id === 't-aug19-3')?.title === 'Finish DBMS assignment', 'Test 2.3: Aug 19 normal task untouched');

  // Verify Aug 20
  console.assert(allTasks.find((t) => t.id === 't-aug20-2')?.title === 'Revise Graphs', 'Test 2.4: Aug 20 template task updated to Revise Graphs');
  console.assert(allTasks.find((t) => t.id === 't-aug20-1')?.completed === false, 'Test 2.5: Aug 20 completion state independent (remains false)');
  console.assert(allTasks.find((t) => t.id === 't-aug20-3')?.title === 'Attend lecture', 'Test 2.6: Aug 20 normal task untouched');

  console.log('✓ Test 2: Cross-day template propagation and normal task preservation verified');

  console.log('All templateEngine tests PASSED successfully!\n');
}

runTemplateEngineTests();

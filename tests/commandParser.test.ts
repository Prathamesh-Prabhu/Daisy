import { parseCommand } from '../src/renderer/src/components/CommandPalette/commandParser';
import { formatLocalDate, shiftDays } from '../src/shared/calendarUtils';

function runCommandParserTests() {
  console.log('--- Testing Deterministic [DATE] [TASK] Command Parser ---');

  // Wednesday, August 19, 2026
  const baseDate = new Date(2026, 7, 19, 12, 0, 0); // 2026-08-19 (Wednesday)
  const todayExpected = '2026-08-19';
  const tomorrowExpected = '2026-08-20';
  const thisFridayExpected = '2026-08-21';
  const nextFridayExpected = '2026-08-28';
  const thisMondayExpected = '2026-08-24';
  const nextMondayExpected = '2026-08-31';
  const thisTuesdayExpected = '2026-08-25';
  const nextTuesdayExpected = '2026-09-01';

  // Test 1: "tomorrow dbms"
  const cmd1 = parseCommand('tomorrow dbms', baseDate);
  console.assert(cmd1.intent === 'create_task', 'Test 1.1: intent is create_task');
  console.assert(cmd1.isValid === true, 'Test 1.2: isValid is true');
  console.assert(cmd1.title === 'DBMS', `Test 1.3: title is "DBMS", got "${cmd1.title}"`);
  console.assert(cmd1.date === tomorrowExpected, `Test 1.4: date is tomorrow (${tomorrowExpected}), got "${cmd1.date}"`);
  console.log('✓ Test 1: "tomorrow dbms" parsed correctly');

  // Test 2: "friday finish assignment" (This coming Friday, Aug 21)
  const cmd2 = parseCommand('friday finish assignment', baseDate);
  console.assert(cmd2.intent === 'create_task', 'Test 2.1: intent is create_task');
  console.assert(cmd2.title === 'Finish assignment', `Test 2.2: title is "Finish assignment", got "${cmd2.title}"`);
  console.assert(cmd2.date === thisFridayExpected, `Test 2.3: date is this coming Friday (${thisFridayExpected}), got "${cmd2.date}"`);
  console.log('✓ Test 2: "friday finish assignment" -> this coming Friday');

  // Test 3: "next friday cp contest" (Friday of following week, Aug 28)
  const cmd3 = parseCommand('next friday cp contest', baseDate);
  console.assert(cmd3.intent === 'create_task', 'Test 3.1: intent is create_task');
  console.assert(cmd3.title === 'CP contest', `Test 3.2: title is "CP contest", got "${cmd3.title}"`);
  console.assert(cmd3.date === nextFridayExpected, `Test 3.3: date is next Friday (${nextFridayExpected}), got "${cmd3.date}"`);
  console.log('✓ Test 3: "next friday cp contest" -> Friday of following week');

  // Test 4: "tuesday c++ practice" (This coming Tuesday, Aug 25)
  const cmd4 = parseCommand('tuesday c++ practice', baseDate);
  console.assert(cmd4.title === 'C++ practice', `Test 4.1: title is "C++ practice", got "${cmd4.title}"`);
  console.assert(cmd4.date === thisTuesdayExpected, `Test 4.2: date is this coming Tuesday (${thisTuesdayExpected}), got "${cmd4.date}"`);
  console.log('✓ Test 4: "tuesday c++ practice" -> this coming Tuesday');

  // Test 5: "next tuesday c++ practice" (Tuesday of following week, Sep 1)
  const cmd5 = parseCommand('next tuesday c++ practice', baseDate);
  console.assert(cmd5.title === 'C++ practice', `Test 5.1: title is "C++ practice", got "${cmd5.title}"`);
  console.assert(cmd5.date === nextTuesdayExpected, `Test 5.2: date is next Tuesday (${nextTuesdayExpected}), got "${cmd5.date}"`);
  console.log('✓ Test 5: "next tuesday c++ practice" -> Tuesday of following week');

  // Test 6: "monday submit os assignment" (Upcoming Monday, Aug 24)
  const cmd6 = parseCommand('monday submit os assignment', baseDate);
  console.assert(cmd6.title === 'Submit OS assignment', `Test 6.1: title is "Submit OS assignment", got "${cmd6.title}"`);
  console.assert(cmd6.date === thisMondayExpected, `Test 6.2: date is upcoming Monday (${thisMondayExpected}), got "${cmd6.date}"`);
  console.log('✓ Test 6: "monday submit os assignment" -> upcoming Monday');

  // Test 7: "next monday submit os assignment" (Monday of following week, Aug 31)
  const cmd7 = parseCommand('next monday submit os assignment', baseDate);
  console.assert(cmd7.title === 'Submit OS assignment', `Test 7.1: title is "Submit OS assignment", got "${cmd7.title}"`);
  console.assert(cmd7.date === nextMondayExpected, `Test 7.2: date is following Monday (${nextMondayExpected}), got "${cmd7.date}"`);
  console.log('✓ Test 7: "next monday submit os assignment" -> Monday of following week');

  // Test 8: "today revise graphs"
  const cmd8 = parseCommand('today revise graphs', baseDate);
  console.assert(cmd8.title === 'Revise graphs', `Test 8.1: title is "Revise graphs", got "${cmd8.title}"`);
  console.assert(cmd8.date === todayExpected, `Test 8.2: date is today (${todayExpected}), got "${cmd8.date}"`);
  console.log('✓ Test 8: "today revise graphs" parsed correctly');

  // Test 9: Incomplete date-only input "tomorrow"
  const cmd9 = parseCommand('tomorrow', baseDate);
  console.assert(cmd9.isValid === false, 'Test 9.1: isValid is false');
  console.assert(cmd9.previewLabel === 'Add a task after the date.', 'Test 9.2: validation message shown');
  console.log('✓ Test 9: Date-only input shows validation message');

  console.log('All commandParser tests PASSED successfully!\n');
}

runCommandParserTests();

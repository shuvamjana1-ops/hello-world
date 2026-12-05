import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_PRESETS,
  executeTerminalCommand,
  filterCommandItems,
  type CommandPaletteEntry,
} from './terminalEngine';

test('executeTerminalCommand handles authentic profile, projects, and education commands', () => {
  const whoami = executeTerminalCommand('whoami');
  assert.ok(whoami.lines.some((line) => line.includes('SHUVAM JANA')));
  assert.ok(whoami.lines.some((line) => line.includes('JIS University')));
  assert.ok(whoami.lines.some((line) => line.includes('Contai Model Institution')));

  const projects = executeTerminalCommand('projects');
  assert.ok(projects.lines.some((line) => line.includes('SENTINEL 1.0')));
  assert.ok(projects.lines.some((line) => line.includes('ChaiKhata')));
  assert.ok(projects.lines.some((line) => line.includes('ASTRA-X')));
});

test('executeTerminalCommand dispatches theme, explode, open project, and clear actions', () => {
  const themeRes = executeTerminalCommand('theme amber');
  assert.equal(themeRes.action.type, 'theme');
  assert.equal(themeRes.action.payload, 'amber');
  assert.ok(THEME_PRESETS.amber.primary);

  const explodeRes = executeTerminalCommand('explode');
  assert.equal(explodeRes.action.type, 'explode');

  const openRes = executeTerminalCommand('open chai');
  assert.equal(openRes.action.type, 'open_project');
  assert.equal(openRes.action.payload, 'chai-khata');

  const clearRes = executeTerminalCommand('clear');
  assert.equal(clearRes.action.type, 'clear');

  const chatRes = executeTerminalCommand('chat');
  assert.equal(chatRes.action.type, 'chat');

  const overdriveRes = executeTerminalCommand('overdrive');
  assert.equal(overdriveRes.action.type, 'overdrive');
  assert.ok(overdriveRes.lines[0].includes('OVERDRIVE'));

  const unknownRes = executeTerminalCommand('foobar');
  assert.equal(unknownRes.action.type, 'none');
  assert.ok(unknownRes.lines[0].includes('Command not found'));
});

test('filterCommandItems matches multi-word queries across label, group, and keywords', () => {
  const entries: CommandPaletteEntry[] = [
    {
      id: 'proj-chai',
      label: 'ChaiKhata (चाय खाता)',
      group: 'Projects',
      keywords: 'hindi voice pwa workers ledger',
    },
    {
      id: 'theme-amber',
      label: 'Solaris Amber Theme',
      group: 'Themes',
      keywords: 'gold warm lighting color',
    },
  ];

  const byTitle = filterCommandItems(entries, 'chai');
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].id, 'proj-chai');

  const byKeyword = filterCommandItems(entries, 'warm color');
  assert.equal(byKeyword.length, 1);
  assert.equal(byKeyword[0].id, 'theme-amber');

  assert.equal(filterCommandItems(entries, '').length, 2);
});

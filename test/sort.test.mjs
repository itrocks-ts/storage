import { reverse }            from '@itrocks/sort'
import { Sort }               from '@itrocks/sort'
import { sortOf }             from '@itrocks/sort'
import { Sort as SortOption } from '@itrocks/storage'
import assert                 from 'node:assert/strict'
import { test }               from 'node:test'

test('explicit sort options and class defaults use the same descending paths', () =>
{
	class Entry
	{}

	const paths = ['-date', 'user', '!ticket.number']
	Sort(...paths)(Entry)

	const option = new SortOption(paths)
	assert.deepEqual(option.properties, [reverse('date'), 'user', reverse('ticket.number')])
	assert.deepEqual(option.properties, sortOf(Entry))
	assert.deepEqual(new SortOption(sortOf(Entry)).properties, option.properties)
})

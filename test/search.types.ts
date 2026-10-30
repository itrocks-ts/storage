import { AND }        from '@itrocks/sql-functions'
import { OR }         from '@itrocks/sql-functions'
import { and }        from '@itrocks/sql-functions'
import { between }    from '@itrocks/sql-functions'
import { or }         from '@itrocks/sql-functions'
import { SearchType } from '../src/data-source'

class Movie
{

	name!: string
	year!: number

}

const criteria: SearchType<Movie> = {
	[OR]: { name: or('Alien', 'Aliens'), [AND]: { year: and(between(1970, 1990), 1980) } }
}
const repeated: SearchType<Movie> = { [OR]: [{ name: 'Alien' }, { name: 'Aliens' }] }
const wrongName: SearchType<Movie> = {
	// @ts-expect-error Unknown property in nested logical conditions.
	[OR]: { title: 'Alien' }
}
const wrongValue: SearchType<Movie> = {
	// @ts-expect-error The property's plain value retains its model type.
	[AND]: { year: '1980' }
}
void [criteria, repeated, wrongName, wrongValue]

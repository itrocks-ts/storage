import { ObjectOrType }     from '@itrocks/class-type'
import { Type }             from '@itrocks/class-type'
import { AND }              from '@itrocks/sql-functions'
import { OR }               from '@itrocks/sql-functions'
import { SqlFunction }      from '@itrocks/sql-functions'
import { Entity }           from './entity'
import { Identifier }       from './entity'
import { MayEntity }        from './entity'
import { Option }           from './option/option'
import { ProjectionResult } from './projection'
import { Selection }        from './projection'
import { SelectionError }   from './selection-error'

export type Options = Option | Array<Option>

export type SearchValue<T> = T | null | SqlFunction | readonly T[]
	| (NonNullable<T> extends Date ? never : NonNullable<T> extends object ? Identifier | readonly Identifier[] : never)

type SearchProperties<T> = { [P in keyof T]?: SearchValue<T[P]> }

export type SearchType<T extends object = object> = SearchProperties<T> & {
	id?:    SearchValue<Identifier>,
	[AND]?: SearchType<T> | readonly SearchType<T>[],
	[OR]?:  SearchType<T> | readonly SearchType<T>[]
} & (object extends T ? Record<string, any> : { [path: `${string}.${string}`]: unknown })

export abstract class DataSource
{

	abstract close(): Promise<void>

	connectObject<T extends object>(object: MayEntity<T>, sourceObjectOrId: Entity<T> | Identifier)
	{
		(object as Entity<T>).id = (typeof sourceObjectOrId === 'object')
			? (sourceObjectOrId as Entity<T>).id
			: sourceObjectOrId
		return object as Entity<T>
	}

	abstract count<T extends object>(type: Type<T>, search?: SearchType<T>): Promise<number>

	async delete<T extends object>(object: Entity<T>, property: keyof Entity<T> = 'id'): Promise<T>
	{
		await this.remove(object, object[property], property)
		return this.disconnectObject(object)
	}

	deleteId<T extends object>(type: ObjectOrType<T>, id: Identifier, property: keyof Entity<T> = 'id')
		: Promise<void> | void
	{
		return this.remove(type, id, property)
	}

	abstract deleteRelatedId<T extends Entity>(object: T, property: keyof T, id: Identifier): void

	disconnectObject<T extends object>(object: Entity<T>): T
	{
		delete (object as Partial<Entity>).id
		return object
	}

	abstract insertRelatedId<T extends Entity>(object: T, property: keyof T, id: Identifier): void

	isObjectConnected<T extends object>(object: MayEntity<T>): object is Entity<T>
	{
		return ('id' in object) && !!object.id
	}

	options(options?: Options): Option[]
	{
		return Array.isArray(options)
			? options
			: (options ? [options] : [])
	}

	abstract read<T extends object>(type: Type<T>, id: Identifier): Promise<Entity<T>>

	async readAll<T extends object>(type: Type<T>, options?: Options): Promise<Entity<T>[]>
	{
		return this.search(type, undefined, options)
	}

	abstract readCollection<T extends object, PT extends object>(
		object: Entity<T>, property: keyof T, type?: Type<PT>
	): Promise<Entity<PT>[]>

	abstract readCollectionIds<T extends object, PT extends object>(
		object: Entity<T>, property: keyof T, type?: Type<PT>
	): Promise<Identifier[]>

	abstract readMultiple<T extends object>(type: Type<T>, ids: Identifier[]): Promise<Entity<T>[]>

	protected abstract persist<T extends object>(object: MayEntity<T>): Promise<Entity<T>>

	protected abstract remove<T extends object>(type: ObjectOrType<T>, id: unknown, property: keyof Entity<T>)
		: Promise<void>

	save<T extends object>(object: MayEntity<T>): Promise<Entity<T>>
	{
		return this.persist(object)
	}

	abstract search<T extends object>(type: Type<T>, search?: SearchType<T>, options?: Options): Promise<Entity<T>[]>

	async searchOne<T extends object>(
		type: Type<T>, search?: SearchType<T>, options?: Options
	): Promise<Entity<T> | undefined>
	{
		return (await this.search(type, search, options))[0]
	}

	async select<T extends object>(
		type: Type<T>, columns: readonly Selection[], search?: SearchType<T>, options?: Options
	): Promise<ProjectionResult<T>>
	{
		throw new SelectionError('unsupported-selection')
	}

}

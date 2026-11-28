[![npm version](https://img.shields.io/npm/v/@itrocks/storage?logo=npm)](https://www.npmjs.org/package/@itrocks/storage)
[![npm downloads](https://img.shields.io/npm/dm/@itrocks/storage)](https://www.npmjs.org/package/@itrocks/storage)
[![GitHub](https://img.shields.io/github/last-commit/itrocks-ts/storage?color=2dba4e&label=commit&logo=github)](https://github.com/itrocks-ts/storage)
[![issues](https://img.shields.io/github/issues/itrocks-ts/storage)](https://github.com/itrocks-ts/storage/issues)
[![discord](https://img.shields.io/discord/1314141024020467782?color=7289da&label=discord&logo=discord&logoColor=white)](https://25.re/ditr)

# storage

Transforms model objects to and from storage systems.

## Overview

`@itrocks/storage` is an abstraction layer module offering a unified API for managing data across various storage
systems, such as databases, files, or APIs.
It simplifies CRUD operations and object relationship handling, independent of the underlying data source.

## Core components

- [DataSource](#datasource-api):
  The core abstraction for connecting to and performing operations on a storage system.
  It provides generic CRUD methods and is designed to be extended for specific storage implementations
  (e.g., MySQL, PostgreSQL, files, or even APIs).

- [Entity](#entity):
  An `Entity` represents a model object linked to a persistent resource in the storage system, such as after reading
  or writing it using data source features.
  Each `Entity` is expected to have a unique [Identifier](#identifier) (`id`).

- [SearchType](#searchtype):
  A flexible object query structure used to define search criteria for finding entities in the storage.

## Installation

```bash
npm i @itrocks/storage
```

## Basic usage

### Setting up a data source

To set up a data source, use the [createDataSource](#createdatasource) function,
which initializes a [DataSource](#datasource-api) based on a configuration object and registers it under a specific name.

```ts
import { createDataSource, ds } from '@itrocks/storage'

// Configure a main MySQL data source
createDataSource({
	engine:   '@itrocks/mysql',
	host:     'localhost',
	user:     'root',
	password: 'password',
	database: 'example_db'
})

// Access the default (main) data source
const dataSource = ds()
```

### CRUD Operations

The following example demonstrates common data access patterns:

```ts
// Saving an Entity
await dataSource.save(new User({ name: 'John Doe' }))

// Reading an Entity by ID
const user = await dataSource.read(User, 1)

// Searching for Entities
const activeUsers = await dataSource.search(User, { active: true })

// Deleting an Entity
await dataSource.delete(user)
```

## Creating a Custom Data Source

To create a custom data source, extend [DataSource](#datasource-api). Implement `persist()` and `remove()`
so the shared `save()`, `delete()` and `deleteId()` methods remain available for composition.

```ts
import { KeyOf, ObjectOrType, Type } from '@itrocks/class-type'
import { DataSource, Entity, Identifier, MayEntity, SearchType } from '@itrocks/storage'

export class MyCustomDataSource extends DataSource
{
	constructor(configuration: { someConfigOption: string }) {
		super()
		// Save custom configuration
	}
	protected override async remove<T extends object>(
		type: ObjectOrType<T>, value: unknown, property: keyof Entity<T>
	) {
		// Delete rows matching the property and value.
	}
	async deleteRelatedId<T extends Entity>(object: T, property: KeyOf<T>, id: Identifier) {
		// Custom delete by related object property id
	}
	insertRelatedId<T extends Entity>(object: T, property: KeyOf<T>, id: Identifier) {
		// Custom insert by related object property id
	}
	async read<T extends object>(type: Type<T>, id: Identifier): Promise<Entity<T>> {
		// Custom read logic
	}
	async readCollection<T extends object, PT extends object>(object: Entity<T>, property: KeyOf<T>, type?: Type<PT>): Promise<Entity<PT>[]> {
		// Custom collection object read logic
	}
	async readCollectionIds<T extends object, PT extends object>(object: Entity<T>, property: KeyOf<T>, type?: Type<PT>): Promise<Identifier[]> {
		// Custom collection object id read logic
	}
  async readMultiple<T extends object>(type: Type<T>, ids: Identifier[]): Promise<Entity<T>[]> {
    // Custom read multiple objects 
  }
	protected override async persist<T extends object>(object: MayEntity<T>): Promise<Entity<T>> {
		// Save the object and return the connected entity.
	}
	async search<T extends object>(type: Type<T>, search: SearchType<T> = {}): Promise<Entity<T>[]> {
		// Custom search logic
	}
}
```

## Registering the Custom Data Source

Once your custom [DataSource](#datasource-api) is implemented,
register it using the [createDataSource](#createDataSource) function:

```ts
createDataSource({
	engine: __dirname + '/my-custom-data-source',
	someConfigOption: 'value'
})
```

## Storage manager Functions API

### createDataSource

```ts
createDataSource(config: object, dataSource: string = 'main'): DataSource
```

Creates and registers a new [DataSource](#datasource-api).

**Parameters:**
- `config`:
  Configuration object for the data source.
- `dataSource`:
  (Optional) Name of the data source. Defaults to `'main'`.

**Returns:**
The registered [DataSource](#datasource-api).

### dataSource

```ts
dataSource(dataSource: string = 'main'): DataSource
```

Retrieves a registered [DataSource](#datasource-api) by name.

### ds

```ts
ds(dataSource: string = 'main'): DataSource
```

Alias for [dataSource](#datasource-api).
Retrieves a registered [DataSource](#datasource-api) by name.

## Entity Types API

### Entity

```ts
type Entity<T extends object = object> = T & { id: Identifier }
```

A model object linked to stored data though an [Identifier](#identifier).

### Identifier

```ts
type Identifier = BigInt | Number | String
```

The identifier of the stored version of the model object.
It is unique for each model object [type](https://github.com/itrocks-ts/class-type#type).

### MayEntity

```ts
type MayEntity<T extends object = object> = T | Entity<T>
```

A model object that may or may not be linked to stored data.

## DataSource API

### delete

```ts
delete(object: Entity<T>): Promise<T>
```

Deletes an entity from the storage.

**Parameters:**
- `object`:
  The model object, as an [Entity](#entity) linked to a data source storage entry.

**Returns:**
The object is returned without its [Identifier](#identifier)
because it no longer matches a stored [Entity](#entity) after deletion.

### read

```ts
read(type: Type<T>, id: Identifier): Promise<Entity<T>>
```

Reads an [Entity](#entity) from the storage, by its identifier.

**Parameters:**
- `type`:
  The [class Type](https://github.com/itrocks-ts/class-type#type) of the [Entity](#entity) to be read.
- `id`:
  The [Identifier](#identifier) of the [Entity](#entity) in the storage.

**Returns:**
A promise resolving to the [Entity](#entity) read from storage.

### readAll

```ts
readAll(type: Type<T>, options?: Options): Promise<Entity<T>[]>
```

Read all the stored [entities](#entity).

**Parameters:**
- `type`:
  The [class Type](https://github.com/itrocks-ts/class-type#type) of the [entities](#entity) to search.
- `options`:
  The [result formatting options](#result-formatting-options).

### readCollection

```ts
readCollection(object: Entity<T>, property: KeyOf<T>, type?: Type<PT>): Promise<Entity<PT>[]>
```

Reads a collection of related entities.

**Parameters:**
- `object`:
  The [Entity](#entity) model object related to the collection to be read.
- `property`:
  The name of the property linking to the collection.
- `type`: (Optional)
  The [class Type](https://github.com/itrocks-ts/class-type#type) of the collection objects.

**Returns:**
An array of [Entity](#entity) objects matching the property `type`.

### save

```ts
save(object: MayEntity<T>): Promise<Entity<T>>
```

Saves an entity.
If the `object` is not an [Entity](#entity),
it will be inserted into the storage and transformed into an [Entity](#entity).

**Parameters:**
- `object`:
  The model object to save into the storage.

**Returns:**
The saved [Entity](#entity).

### search

```ts
search(type: Type<T>, search?: SearchType<T>, options?: Options): Promise<Entity<T>[]>
```

Searches for [entities](#entity) matching the criteria.

**Parameters:**
- `type`:
  The [class Type](https://github.com/itrocks-ts/class-type#type) of the [entities](#entity) to search.
- `search`:
  The search criteria as a flexible [query object](#searchtype).
- `options`:
  The [result formatting options](#result-formatting-options).

### select

```ts
select<T extends object>(
  type: Type<T>, columns: readonly Selection[], search?: SearchType<T>, options?: Options
): Promise<ProjectionResult<T>>
```

Requests selected property values, separately from complete entities returned by `search()`.
All projection types, `SelectionError`, `SelectionErrorCode` and `Identifiers` are named exports from
`@itrocks/storage`. Existing custom adapters inherit a method that rejects asynchronously with
`SelectionError('unsupported-selection')`. It never calls `search()`. An adapter must override `select()` to provide
projection; this package does not resolve paths, build queries or hydrate objects.

An adapter can expose the hydrated root as `row.object`. It is a partial instance containing the identifier
and the fields loaded by the projection, suitable for rendering.

```ts
import { dataSource, SelectionError } from '@itrocks/storage'

class Invoice
{
}

try {
  const result = await dataSource().select(Invoice, ['number', ['customer', 'name']])
  // result.columns describes the cells in each result.rows entry.
}
catch (error) {
  if (!(error instanceof SelectionError)) throw error
  console.error(error.code, error.path, error.cause)
}
```

`SelectionPath` is `string | readonly string[]`. `Selection` also accepts
`{ path: SelectionPath; objectFields?: readonly SelectionPath[] }`. Object fields are relative to the selected object.
Adapters normalise paths to nonempty dot-separated metadata segments without trimming or changing case, reject
invalid or duplicate paths, and reject object fields on scalar columns. Empty columns request root identities with
empty cells. Omitted criteria mean no restriction; omitted options use adapter selection defaults.

The result contracts are:

```ts
type ProjectedObject<T extends object = object> = Partial<T> & { id: Identifier }
type ProjectionColumn = {
  path: string
  kind: 'scalar' | 'object'
  objectType?: Type
  objectFields?: readonly string[]
}
type ProjectionCell =
  | { kind: 'value'; value: unknown; loadedFields?: readonly string[] }
  | { kind: 'absent'; at: string }
  | { kind: 'unloaded'; reason: 'ignored' }
type ProjectionRow = { rootId: Identifier; cells: readonly ProjectionCell[] }
type ProjectionResult<T extends object = object> = {
  rootType: Type<T>
  columns: readonly ProjectionColumn[]
  rows: readonly ProjectionRow[]
}
```

`cells[i]` corresponds to `columns[i]`, in requested order. Descriptors remain present when no rows match.
A loaded scalar `null` or `undefined` is a `value`; `absent.at` identifies the first absent relationship.
An ignored scalar conversion is `unloaded`. Invalid paths and failed conversions reject instead of returning empty
successful cells. Object values retain the target prototype and storage identity. They contain only selected fields;
`objectFields` describes the planned fields and each cell's `loadedFields` describes its actual loaded fields.
Omitted object fields request directly stored scalar fields plus identity. Never save a `ProjectedObject` as a
complete entity or infer that unselected fields have been loaded.

Adapters implementing projection must preserve scoped criteria, reject plural selected/sorted paths and unsupported
options, bind identifiers, and perform conversion at the final property. Selection defaults are ascending root id,
unbounded rows and no implicit total. Explicit `Sort` options preserve their order and add root id as a unique
ascending tie-breaker unless already included. `Sort` or `new Sort([])` requests default sort metadata.
`Limit(limit, offset)` uses nonnegative safe integers and zero-based offset; zero limit means no rows.
An offset requires a finite limit. Contradictory options reject. `count(type, sameSearch)` provides a separate root
count without the selection limit. Existing `search()` option behaviour is unchanged.

### SelectionError

```ts
new SelectionError(code: SelectionErrorCode, path?: string, options?: ErrorOptions)
```

Extends `Error` with name `SelectionError`, a machine-readable `code`, optional property `path`, and standard
`options.cause` preservation. Codes are `ambiguous-type`, `conversion`, `invalid-path`, `multiple-values`,
`unsupported-option` and `unsupported-selection`. The default message is the code, followed by `: path` when given.

### searchOne

```ts
searchOne(type: Type<T>, search?: SearchType<T>, options?: Options): Promise<Entity<T>[]>
```

Searches one [entity](#entity) matching the criteria.

It is recommended to use this function only with search criteria that represent a uniqueness constraint
and match exactly one entity.

**Parameters:**
- `type`:
  The [class Type](https://github.com/itrocks-ts/class-type#type) of the [entities](#entity) to search.
- `search`:
  The search criteria as a flexible [query object](#searchtype).
- `options`:
  The [result formatting options](#result-formatting-options).

## SearchType

`SearchType<T>` checks the model's direct property names and plain value types, including in recursive logical groups.
Values also accept `SqlFunction` comparisons, nulls, array criteria and object identities. Dot-separated paths are
accepted for related properties; the adapter resolves and validates those paths at runtime.
The default `SearchType` without a model remains available for dynamically constructed criteria.

```ts
import { AND, OR, between, or } from '@itrocks/sql-functions'
import { SearchType } from '@itrocks/storage'

class Movie
{
	title!: string
	year!: number
}

const criteria: SearchType<Movie> = {
	[OR]: {
		title: or('Alien', 'Aliens'),
		[AND]: { title: 'Predator', year: between(1980, 1990) }
	}
}
```

The symbol keys avoid collisions with model properties. Groups accept either an object or an array of objects;
array elements are ordinary `AND` condition objects. Use arrays to repeat a property in separate branches.
These symbols are in-memory keys and are omitted by JSON serialisation. Concrete data sources implement execution.

## Result formatting options

### Identifiers

```ts
import { Identifiers } from '@itrocks/storage'

const visibleRows = new Identifiers([1, '2', 3n])
```

`Identifiers extends Option` accepts `constructor(readonly ids: readonly Identifier[])` and retains the supplied
array. Its readonly type does not freeze or copy that array at runtime. Projection adapters deduplicate ids, bind
them and intersect them with criteria and mandatory scope. Empty ids mean no rows. This option carries the neutral
restriction; it does not execute a query or change legacy `search()` handling.

### Sort

```ts
import { Sort } from '@itrocks/data-source'
```

Use `Sort` or `new Sort()` to order results by the default sort order
defined by the [@Sort](https://github.com/itrocks-ts/sort) decorator.

Use `new Sort(['property1', 'propertyN'])` to order results by the values of the specified property paths.

Property paths prefixed with `'-'` will be sorted in descending order.

**Example:**

```ts
import { Sort } from '@itrocks/data-source'
import { User } from '@itrocks/user'

// (...)

// No sorting applied
const unsortedUsers = dataSource.readAll(User)

// Sorted by the default order defined with @Sort
const sortedUsers = dataSource.readAll(User, Sort)

// Sorted by email ascending, then identifier descending
const customSortUsers = dataSource.readAll(User, new Sort(['email', '-identifier']))
```

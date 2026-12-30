import { normaliseSort }     from '@itrocks/sort'
import type { PropertyPath } from '@itrocks/sort'
import { Option }            from './option'

export type { PropertyPath }
export type PropertyPaths = Array<PropertyPath>

export class Sort extends Option
{

	properties: PropertyPaths

	constructor(properties: PropertyPaths)
	{
		super()
		this.properties = normaliseSort(properties)
	}

}

export function sort(properties: PropertyPaths)
{
	return new Sort(properties)
}

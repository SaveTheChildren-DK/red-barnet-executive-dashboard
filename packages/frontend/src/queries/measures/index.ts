import descriptionsQuery from './descriptions.dax?raw';
import { fundraisingConnection } from '../connection';

/** Every measure that has a description in the model. Columns: Name, Description. */
export function measureDescriptions() {
  return { connection: fundraisingConnection, query: descriptionsQuery };
}

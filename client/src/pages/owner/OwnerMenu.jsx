import ResourceManager from '../../components/ResourceManager';
import { foodColumns, foodFields } from '../admin/AdminResources';

const fields = foodFields(false);
const columns = foodColumns(false);
export default function OwnerMenu() { return <ResourceManager title="My Menu" base="/owner/foods" noun="dish" fields={fields} columns={columns} />; }

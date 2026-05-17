import dotenv from 'dotenv';
import { discoverAgents, loadExternalPlugins } from './plugin-registry.js';

dotenv.config();

export async function bootstrap() {
  discoverAgents();
  loadExternalPlugins();
}

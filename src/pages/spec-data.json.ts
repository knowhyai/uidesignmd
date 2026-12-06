import type { APIRoute } from 'astro';
import { techniques, categories } from '../data/techniques';

export const GET: APIRoute = () => Response.json({ techniques, categories });

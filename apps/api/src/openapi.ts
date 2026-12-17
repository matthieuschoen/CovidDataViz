import {
  compareResponseSchema,
  countryLatestSchema,
  dailyStatSchema,
  summarySchema,
} from '@covid/shared';
import type { FastifySchema } from 'fastify';
import { z, type ZodTypeAny } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

/** Les schémas Zod partagés avec le front servent aussi de source de vérité pour la doc OpenAPI. */
function toSchema(schema: ZodTypeAny) {
  const json: Record<string, unknown> = { ...zodToJsonSchema(schema, { target: 'openApi3' }) };
  delete json.$schema;
  return json;
}

/** Format des erreurs de validation de Fastify (paramètre invalide). */
const error400 = {
  type: 'object',
  properties: {
    statusCode: { type: 'integer', examples: [400] },
    code: { type: 'string', examples: ['FST_ERR_VALIDATION'] },
    error: { type: 'string', examples: ['Bad Request'] },
    message: {
      type: 'string',
      examples: ['querystring/country must NOT have fewer than 3 characters'],
    },
  },
};

export const healthSchema: FastifySchema = {
  tags: ['Système'],
  summary: 'Santé du service',
  description: "Vérifie que l'API répond et que la base de données est joignable.",
  response: {
    200: {
      type: 'object',
      properties: { status: { type: 'string', examples: ['ok'] } },
    },
  },
};

export const summaryRouteSchema: FastifySchema = {
  tags: ['Données'],
  summary: 'Chiffres clés mondiaux',
  description:
    'Somme de tous les pays à la dernière date disponible. `active` = cas confirmés − décès − guéris (les guérisons ne sont plus publiées par JHU, donc `recovered` vaut 0). ' +
    "`lastUpdate` est `null` tant qu'aucune donnée n'a été importée.",
  response: { 200: toSchema(summarySchema) },
};

export const countriesRouteSchema: FastifySchema = {
  tags: ['Données'],
  summary: 'Pays avec leurs dernières statistiques',
  description:
    'Un élément par pays, à la dernière date disponible, trié par nom. Les valeurs sont cumulées, sauf `newConfirmed` et `newDeaths` qui sont les nouveaux cas du jour. Liste vide si la base est vide.',
  response: { 200: toSchema(z.array(countryLatestSchema)) },
};

export const timeSeriesRouteSchema: FastifySchema = {
  tags: ['Données'],
  summary: "Série temporelle quotidienne (monde ou d'un pays)",
  description:
    'Une ligne par date, triée de la plus ancienne à la plus récente. Sans paramètre, les valeurs sont la somme de tous les pays.',
  querystring: {
    type: 'object',
    properties: {
      country: {
        type: 'string',
        minLength: 3,
        maxLength: 3,
        description: "Code ISO 3166-1 alpha-3 d'un pays (insensible à la casse).",
        examples: ['FRA'],
      },
    },
  },
  response: { 200: toSchema(z.array(dailyStatSchema)), 400: error400 },
};

export const compareRouteSchema: FastifySchema = {
  tags: ['Données'],
  summary: "Comparer jusqu'à 5 pays",
  description:
    "Renvoie, pour chaque pays demandé, sa fiche et sa série quotidienne complète. L'ordre des pays est celui de la requête ; les codes inconnus sont ignorés.",
  querystring: {
    type: 'object',
    required: ['countries'],
    properties: {
      countries: {
        type: 'string',
        pattern: '^[A-Za-z]{3}(,[A-Za-z]{3}){0,4}$',
        description: 'Codes ISO 3166-1 alpha-3 séparés par des virgules (1 à 5 pays).',
        examples: ['FRA,DEU,ITA'],
      },
    },
  },
  response: { 200: toSchema(compareResponseSchema), 400: error400 },
};

export const openapiInfo = {
  title: 'CovidDataViz API',
  description:
    'Données mondiales Covid-19 issues du dépôt JHU CSSE (du 22/01/2020 au 09/03/2023), normalisées par pays (codes ISO3).',
  version: '0.1.0',
};

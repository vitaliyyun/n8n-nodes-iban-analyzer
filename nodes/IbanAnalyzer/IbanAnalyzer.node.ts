import type { INodeType, INodeTypeDescription } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

/**
 * Declarative node: every operation is a described HTTP request, so there is
 * no execute() and no runtime dependency. n8n's verification guidelines forbid
 * runtime dependencies outright, and the routing form is also the one that
 * keeps working when the API grows a field.
 */
export class IbanAnalyzer implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'IBAN Analyzer',
		name: 'ibanAnalyzer',
		icon: 'file:ibanAnalyzer.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
		description:
			'Resolve an IBAN to the bank behind it, or a BIC back to its bank, from national bank registers',
		// An agent filling in a vendor record needs exactly this one call, and
		// the answer is a short, flat object - which is the shape a tool result
		// should be.
		usableAsTool: true,
		defaults: {
			name: 'IBAN Analyzer',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'ibanAnalyzerApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://iban-analyzer.com/api/v1',
			headers: {
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'BIC', value: 'bic' },
					{ name: 'Country', value: 'country' },
					{ name: 'IBAN', value: 'iban' },
				],
				default: 'iban',
			},

			// ---- IBAN -------------------------------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['iban'] } },
				options: [
					{
						name: 'Analyze',
						value: 'analyze',
						action: 'Analyze an IBAN',
						description: 'Name the bank behind an IBAN, with BIC, city and country',
						routing: {
							request: {
								method: 'POST',
								url: '/analyze',
								body: {
									iban: '={{ $parameter["iban"] }}',
								},
							},
							output: {
								postReceive: [
									{
										type: 'rootProperty',
										properties: { property: 'results' },
									},
								],
							},
						},
					},
					{
						name: 'Validate',
						value: 'validate',
						action: 'Validate an IBAN',
						description:
							'Check structure, length and the check digit, without looking up the bank',
						routing: {
							request: {
								method: 'POST',
								url: '/validate',
								body: {
									iban: '={{ $parameter["iban"] }}',
								},
							},
							output: {
								postReceive: [
									{
										type: 'rootProperty',
										properties: { property: 'results' },
									},
								],
							},
						},
					},
				],
				default: 'analyze',
			},
			{
				displayName: 'IBAN',
				name: 'iban',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'DE89370400440532013000',
				description: 'The IBAN to look up. Spaces are fine.',
				displayOptions: { show: { resource: ['iban'] } },
			},

			// ---- BIC --------------------------------------------------------
			// The other direction. A remittance file or a supplier form often
			// carries a BIC and no IBAN, and the question is still who holds it.
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['bic'] } },
				options: [
					{
						name: 'Get Bank',
						value: 'getBank',
						action: 'Get the bank holding a BIC',
						description:
							'Name the bank registered to a BIC, with its city, address and postcode',
						routing: {
							request: {
								method: 'GET',
								url: '=/bic/{{ $parameter["bic"] }}',
							},
						},
					},
				],
				default: 'getBank',
			},
			{
				displayName: 'BIC',
				name: 'bic',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'SPNODK22XXX',
				description:
					'A BIC/SWIFT code, 8 or 11 characters. The country is read from characters 5-6, so none is asked for.',
				displayOptions: { show: { resource: ['bic'] } },
			},

			// ---- Country ----------------------------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['country'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many countries',
						description: 'Every IBAN country, and whether bank data is held for it',
						routing: {
							request: {
								method: 'GET',
								url: '/countries',
							},
						},
					},
					{
						name: 'Get',
						value: 'get',
						action: 'Get a country',
						description: "One country's IBAN length, SEPA membership and rules",
						routing: {
							request: {
								method: 'GET',
								url: '=/countries/{{ $parameter["countryCode"] }}',
							},
						},
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Country Code',
				name: 'countryCode',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'DE',
				description: 'ISO 3166-1 alpha-2 country code',
				displayOptions: { show: { resource: ['country'], operation: ['get'] } },
			},
		],
	};
}

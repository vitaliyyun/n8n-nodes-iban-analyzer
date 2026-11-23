import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class IbanAnalyzerApi implements ICredentialType {
	name = 'ibanAnalyzerApi';

	displayName = 'IBAN Analyzer API';

	icon: Icon = 'file:ibanAnalyzer.svg';

	documentationUrl = 'https://iban-analyzer.com/ib-api/api-docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Created with your account and shown on the dashboard at iban-analyzer.com/ib-api/dashboard. A free account includes 50 bank lookups a month.',
		},
	];

	// The key travels as a header. In a query string it would end up in access
	// logs, referrers and browser history.
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{ $credentials.apiKey }}',
			},
		},
	};

	// Costs nothing to run: the country list is not metered, so testing a
	// credential never spends the allowance it is being tested against.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://iban-analyzer.com',
			url: '/api/v1/countries',
			method: 'GET',
		},
	};
}

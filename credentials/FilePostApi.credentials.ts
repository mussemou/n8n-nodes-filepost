import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class FilePostApi implements ICredentialType {
	name = 'filePostApi';
	displayName = 'FilePost API';
	icon: Icon = {
		light: 'file:../nodes/FilePost/filepost.svg',
		dark: 'file:../nodes/FilePost/filepost.dark.svg',
	};
	documentationUrl =
		'https://filepost.dev/integrations/n8n?utm_source=n8n&utm_medium=credential&utm_campaign=n8n_node&utm_content=credential_help';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			placeholder: 'fh_...',
			description: 'Your FilePost API key. Get one free at filepost.dev/integrations/n8n',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-Key': '={{$credentials.apiKey}}',
			},
		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://filepost.dev/v1',
			url: '/account',
			method: 'GET',
		},
	};
}

import {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
} from 'n8n-workflow';

export class FilePost implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'FilePost',
		name: 'filePost',
			icon: {
				light: 'file:filepost.svg',
				dark: 'file:filepost.dark.svg',
			},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Turns binary or base64 files into public CDN URLs',
		defaults: {
			name: 'FilePost',
		},
			inputs: [NodeConnectionTypes.Main],
			outputs: [NodeConnectionTypes.Main],
			usableAsTool: true,
		credentials: [
			{
				name: 'filePostApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
					options: [
						{
							name: 'Delete File',
							value: 'delete',
							description: 'Deletes a file',
							action: 'Delete file',
						},
						{
							name: 'Get File',
							value: 'get',
							description: 'Gets details for a specific file',
							action: 'Get file details',
						},
					{
						name: 'List Files',
						value: 'list',
						description: 'Lists uploaded files',
						action: 'List files',
					},
						{
							name: 'Upload Base64',
							value: 'uploadBase64',
							description: 'Uploads a base64 string and returns a public URL',
							action: 'Upload base64 file',
						},
						{
							name: 'Upload File',
							value: 'upload',
							description: 'Uploads binary data and returns a public URL',
							action: 'Upload file',
					},
				],
				default: 'upload',
			},
			{
				displayName: 'Base64 Data',
				name: 'base64Data',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['uploadBase64'],
					},
				},
				description: 'Base64 content or a data URL from the previous node',
			},
			{
				displayName: 'File Name',
				name: 'fileName',
				type: 'string',
				default: 'upload.bin',
				required: true,
				displayOptions: {
					show: {
						operation: ['uploadBase64'],
					},
				},
			},
			{
				displayName: 'Content Type',
				name: 'contentType',
				type: 'string',
				default: 'application/octet-stream',
				required: true,
				displayOptions: {
					show: {
						operation: ['uploadBase64'],
					},
				},
			},
			// Upload fields
			{
				displayName: 'Input Binary Field',
				name: 'binaryPropertyName',
				type: 'string',
				default: 'data',
				required: true,
				displayOptions: {
					show: {
						operation: ['upload'],
					},
				},
				description: 'Name of the binary property containing the file to upload',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						operation: ['upload', 'uploadBase64'],
					},
				},
				options: [
					{
						displayName: 'Expiry',
						name: 'expiresIn',
						type: 'string',
						default: '',
						placeholder: '7d',
						description: 'Optional lifetime such as 30s, 24h, or 7d. Leave blank for no automatic deletion.',
					},
					{
						displayName: 'Filename in URL',
						name: 'filenameMode',
						type: 'options',
						options: [
							{
								name: 'Use Account Default',
								value: '',
							},
							{
								name: 'Hidden (Download)',
								value: 'download',
							},
							{
								name: 'Visible (Public)',
								value: 'public',
							},
						],
						default: '',
						description: 'Whether the original filename appears in the public URL',
					},
				],
			},
			// Get/Delete fields
			{
				displayName: 'File ID',
				name: 'fileId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['get', 'delete'],
					},
				},
				description: 'The ID of the file',
			},
			// List fields
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						operation: ['list'],
					},
				},
				options: [
					{
						displayName: 'Page',
						name: 'page',
						type: 'number',
						default: 1,
						description: 'Page number',
					},
					{
						displayName: 'Per Page',
						name: 'perPage',
						type: 'number',
						default: 50,
						description: 'Number of results per page (max 100)',
					},
				],
			},
			// Settings saved by 0.2.3 and older. n8n drops values of fields that are not declared,
			// so these stay declared (hidden) to keep expiry and paging working in existing workflows.
			{
				displayName: 'Expiry (Legacy)',
				name: 'expiresIn',
				type: 'hidden',
				default: '',
				displayOptions: {
					show: {
						operation: ['upload', 'uploadBase64'],
					},
				},
			},
			{
				displayName: 'Filename in URL (Legacy)',
				name: 'filenameMode',
				type: 'hidden',
				default: '',
				displayOptions: {
					show: {
						operation: ['upload', 'uploadBase64'],
					},
				},
			},
			{
				displayName: 'Page (Legacy)',
				name: 'page',
				type: 'hidden',
				default: 1,
				displayOptions: {
					show: {
						operation: ['list'],
					},
				},
			},
			{
				displayName: 'Per Page (Legacy)',
				name: 'perPage',
				type: 'hidden',
				default: 50,
				displayOptions: {
					show: {
						operation: ['list'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const operation = this.getNodeParameter('operation', 0) as string;
		const apiBaseUrl = 'https://filepost.dev/v1';
		const uploadBaseUrl = 'https://upload.filepost.dev/v1';

		for (let i = 0; i < items.length; i++) {
			try {
				if (operation === 'upload') {
					const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;
					const binaryData = this.helpers.assertBinaryData(i, binaryPropertyName);
					const buffer = await this.helpers.getBinaryDataBuffer(i, binaryPropertyName);

					let fileName = binaryData.fileName;
					const mimeType = binaryData.mimeType || 'application/octet-stream';
					if (!fileName || !fileName.includes('.')) {
						const ext = mimeType.split('/')[1]?.split(';')[0] || 'bin';
						fileName = `upload.${ext}`;
					}

					const formData = new FormData();
					formData.append('file', new Blob([new Uint8Array(buffer)], { type: mimeType }), fileName);
					const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as {
						expiresIn?: string;
						filenameMode?: string;
					};
					const expiresIn =
						additionalOptions.expiresIn ?? (this.getNodeParameter('expiresIn', i, '') as string);
					const filenameMode =
						additionalOptions.filenameMode ?? (this.getNodeParameter('filenameMode', i, '') as string);
					if (expiresIn) formData.append('expires_in', expiresIn);
					if (filenameMode) formData.append('filename_mode', filenameMode);

					const response = await this.helpers.httpRequestWithAuthentication.call(this, 'filePostApi', {
						method: 'POST',
						url: `${uploadBaseUrl}/upload`,
						body: formData,
						headers: { 'X-FilePost-Integration': 'n8n' },
						json: true,
					});

					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });

				} else if (operation === 'uploadBase64') {
					const data = this.getNodeParameter('base64Data', i) as string;
					const filename = this.getNodeParameter('fileName', i) as string;
					const contentType = this.getNodeParameter('contentType', i) as string;
					const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as {
						expiresIn?: string;
						filenameMode?: string;
					};
					const expiresIn =
						additionalOptions.expiresIn ?? (this.getNodeParameter('expiresIn', i, '') as string);
					const filenameMode =
						additionalOptions.filenameMode ?? (this.getNodeParameter('filenameMode', i, '') as string);
					const body: Record<string, string> = {
						data_base64: data,
						filename,
						content_type: contentType,
					};
					if (expiresIn) body.expires_in = expiresIn;
					if (filenameMode) body.filename_mode = filenameMode;

					const response = await this.helpers.httpRequestWithAuthentication.call(this, 'filePostApi', {
						method: 'POST',
						url: `${uploadBaseUrl}/upload/base64`,
						body,
						headers: { 'X-FilePost-Integration': 'n8n' },
						json: true,
					});

					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });

				} else if (operation === 'list') {
					const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as {
						page?: number;
						perPage?: number;
					};
					const page = additionalOptions.page ?? (this.getNodeParameter('page', i, 1) as number);
					const perPage =
						additionalOptions.perPage ?? (this.getNodeParameter('perPage', i, 50) as number);

					const response = await this.helpers.httpRequestWithAuthentication.call(this, 'filePostApi', {
						method: 'GET',
						url: `${apiBaseUrl}/files`,
						qs: { page, per_page: perPage },
						json: true,
					});

					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });

				} else if (operation === 'get') {
					const fileId = this.getNodeParameter('fileId', i) as string;

					const response = await this.helpers.httpRequestWithAuthentication.call(this, 'filePostApi', {
						method: 'GET',
						url: `${apiBaseUrl}/files/${fileId}`,
						json: true,
					});

					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });

				} else if (operation === 'delete') {
					const fileId = this.getNodeParameter('fileId', i) as string;

					const response = await this.helpers.httpRequestWithAuthentication.call(this, 'filePostApi', {
						method: 'DELETE',
						url: `${apiBaseUrl}/files/${fileId}`,
						json: true,
					});

					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}

import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
} from 'n8n-workflow';

// Helper functions (outside class because execute() rebinds 'this')
function randomInt(min: number, max: number): number {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimalPlaces: number): number {
	const value = Math.random() * (max - min) + min;
	return Number(value.toFixed(decimalPlaces));
}

function multipleRandomInt(min: number, max: number, count: number, unique: boolean): number[] {
	const results: number[] = [];

	if (unique) {
		const available = Array.from({ length: max - min + 1 }, (_, i) => min + i);
		for (let i = 0; i < count; i++) {
			const randomIndex = Math.floor(Math.random() * available.length);
			results.push(available[randomIndex]);
			available.splice(randomIndex, 1);
		}
	} else {
		for (let i = 0; i < count; i++) {
			results.push(randomInt(min, max));
		}
	}

	return results;
}

export class RandomGenerator implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Random Number Generator',
		name: 'randomGenerator',
		icon: 'fa:dice',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Generate random numbers within a specified range',
		defaults: {
			name: 'Random Generator',
		},
		inputs: ['main'],
		outputs: ['main'],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Random Integer',
						value: 'randomInt',
						description: 'Generate a random integer within a range',
						action: 'Generate a random integer within a range',
					},
					{
						name: 'Random Float',
						value: 'randomFloat',
						description: 'Generate a random floating-point number within a range',
						action: 'Generate a random floating point number within a range',
					},
					{
						name: 'Multiple Random Numbers',
						value: 'multipleRandom',
						description: 'Generate multiple random numbers within a range',
						action: 'Generate multiple random numbers within a range',
					},
				],
				default: 'randomInt',
			},
			{
				displayName: 'Minimum',
				name: 'min',
				type: 'number',
				default: 0,
				description: 'Minimum value (inclusive)',
				required: true,
			},
			{
				displayName: 'Maximum',
				name: 'max',
				type: 'number',
				default: 100,
				description: 'Maximum value (inclusive for integers, exclusive for floats)',
				required: true,
			},
			{
				displayName: 'Count',
				name: 'count',
				type: 'number',
				default: 5,
				description: 'How many random numbers to generate',
				displayOptions: {
					show: {
						operation: ['multipleRandom'],
					},
				},
			},
			{
				displayName: 'Decimal Places',
				name: 'decimalPlaces',
				type: 'number',
				default: 2,
				description: 'Number of decimal places for float values',
				displayOptions: {
					show: {
						operation: ['randomFloat'],
					},
				},
			},
			{
				displayName: 'Output Field Name',
				name: 'outputField',
				type: 'string',
				default: 'randomNumber',
				description: 'Name of the field to store the result',
			},
			{
				displayName: 'Unique Numbers',
				name: 'unique',
				type: 'boolean',
				default: false,
				description: 'Whether to ensure all generated numbers are unique (only for multiple random)',
				displayOptions: {
					show: {
						operation: ['multipleRandom'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				const min = this.getNodeParameter('min', i) as number;
				const max = this.getNodeParameter('max', i) as number;
				const outputField = this.getNodeParameter('outputField', i) as string;

				if (min > max) {
					throw new NodeOperationError(
						this.getNode(),
						'Minimum value cannot be greater than maximum value',
						{ itemIndex: i },
					);
				}

				let result: number | number[];

				switch (operation) {
					case 'randomInt':
						result = randomInt(min, max);
						break;

					case 'randomFloat':
						const decimalPlaces = this.getNodeParameter('decimalPlaces', i) as number;
						result = randomFloat(min, max, decimalPlaces);
						break;

					case 'multipleRandom':
						const count = this.getNodeParameter('count', i) as number;
						const unique = this.getNodeParameter('unique', i) as boolean;

						if (unique && count > (max - min + 1)) {
							throw new NodeOperationError(
								this.getNode(),
								`Cannot generate ${count} unique numbers in range ${min}-${max}. Range only contains ${max - min + 1} possible values.`,
								{ itemIndex: i },
							);
						}

						result = multipleRandomInt(min, max, count, unique);
						break;

					default:
						throw new NodeOperationError(
							this.getNode(),
							`Unknown operation: ${operation}`,
							{ itemIndex: i },
						);
				}

				const newItem: INodeExecutionData = {
					json: {
						...items[i].json,
						[outputField]: result,
					},
					pairedItem: { item: i },
				};

				returnData.push(newItem);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							...items[i].json,
							error: (error as Error).message,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}

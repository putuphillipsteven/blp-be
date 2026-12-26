/** @type {import('ts-jest').JestConfigWithTsJest} **/
module.exports = {
	testEnvironment: 'node',
	transform: {
		'^.+\.ts$': 'ts-jest',
	},
	// The Prisma 7 generated client imports its own files as "./x.js"; map them to the .ts sources.
	moduleNameMapper: {
		'^(\.{1,2}/.*)\.js$': '$1',
	},
	moduleFileExtensions: ['js', 'jsx', 'ts', 'tsx'],
	testMatch: ['**/src/test/**/*.test.ts'],
	setupFiles: ['<rootDir>/jest.setup.js'],
};

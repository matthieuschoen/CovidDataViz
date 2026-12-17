import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Sans globals vitest, RTL ne démonte pas seul : les animations survivraient à jsdom.
afterEach(cleanup);

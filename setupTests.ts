import { setKlientConfig } from "@src/shared/utils/client/klientConfig";
import * as matchers from "@testing-library/jest-dom/matchers";
import { expect, vi } from "vitest";
import createFetchMock from "vitest-fetch-mock";
import { testKlientConfig } from "./test/unittest/utils/testConfig";

const fetchMocker = createFetchMock(vi);

expect.extend(matchers);

fetchMocker.enableMocks();

setKlientConfig(testKlientConfig);

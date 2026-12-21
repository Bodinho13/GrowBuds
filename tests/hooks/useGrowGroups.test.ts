import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useGrowGroups } from "../../hooks/useGrowGroups";
import { useServices } from "../../services/ServicesContext";

jest.mock("../../services/ServicesContext");

const mockGetAll = jest.fn();

const growGroups = [
    {
        id: "group-001",
        name: "Zelt 1",
        createdAt: new Date("2026-04-01"),
        updatedAt: new Date("2026-04-02"),
        archivedAt: undefined,
        isArchived: false,
    },
];

describe("useGrowGroups", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        (useServices as jest.Mock).mockReturnValue({
            growGroupService: {
                getAll: mockGetAll,
            },
        });
    });

    it("loads grow groups", async () => {
        mockGetAll.mockResolvedValue(growGroups);

        const { result } = renderHook(() => useGrowGroups());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });
        expect(result.current.growGroups).toEqual(growGroups);
        expect(mockGetAll).toHaveBeenCalledTimes(1);
    });

    it("refreshes grow groups", async () => {
        mockGetAll.mockResolvedValue(growGroups);

        const { result } = renderHook(() => useGrowGroups());

        await waitFor(() => {
            expect(mockGetAll).toHaveBeenCalledTimes(1);
        });

        await act(async () => {
            await result.current.refresh();
        });
        expect(mockGetAll).toHaveBeenCalledTimes(2);
        expect(result.current.growGroups).toEqual(growGroups);
    });
});

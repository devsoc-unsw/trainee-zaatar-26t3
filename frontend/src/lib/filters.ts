import type { CohortRole } from "@backend/generated/prisma/enums";
import type { CohortMember } from "@/types/members";

// "" means "any" for the year dropdown
export type Filters = {
  // matches names, degrees and interests (since these can get messy e.g. CompSci vs Computer Science)
  search: string;
  role: "all" | CohortRole;
  year: string;
};

export const NO_FILTERS: Filters = { search: "", role: "all", year: "" };

// Ignore capitals and extra spaces
export function normalise(text: string): string {
  return text.trim().toLowerCase();
}

type SearchField = "any" | "name" | "degree" | "interest";

// "name: heiji" searches only names, "degree: chem" only degrees,
// and plain "heiji" searches names, degrees and interests
function parseSearch(text: string): { field: SearchField; value: string } {
  // Regex for "field: value" searches, e.g. "Name: Heiji" or "degree:chem"
  //   ^                         start of the text
  //   \s*                       any spaces before the field
  //   (name|degree|interest)    the field, captured as match[1]
  //   \s*:\s*                   a colon, with optional spaces either side
  //   (.*)                      everything after the colon, captured as match[2]
  //   $                         end of the text
  //   i                         ignore capitals, so "Name" and "NAME" work too
  // The regex reads the whole text at once and captures both parts:
  // match[1] says which field to search, match[2] is what to look for in it.
  // Example: "Degree : chem" -> match[1] = "Degree", match[2] = "chem",
  // so only degrees are searched for "chem".
  const match = text.match(/^\s*(name|degree|interest)\s*:\s*(.*)$/i);
  if (match) {
    return {
      field: match[1].toLowerCase() as SearchField,
      value: normalise(match[2]),
    };
  }
  return { field: "any", value: normalise(text) };
}

export function matchesFilters(
  member: CohortMember,
  filters: Filters,
): boolean {
  const { user } = member;

  if (filters.role !== "all" && member.role !== filters.role) {
    return false;
  }
  if (filters.year !== "" && String(user.year) !== filters.year) {
    return false;
  }

  const { field, value } = parseSearch(filters.search);
  if (value === "") {
    return true;
  }

  // Find partial matches
  const nameMatches = normalise(user.name).includes(value);
  const degreeMatches = normalise(user.degree).includes(value);
  const interestMatches = user.interests.some((interest) =>
    normalise(interest).includes(value),
  );

  if (field === "name") {
    return nameMatches;
  }
  if (field === "degree") {
    return degreeMatches;
  }
  if (field === "interest") {
    return interestMatches;
  }
  return nameMatches || degreeMatches || interestMatches;
}

export type FilterOptions = { years: string[] };

// The choices for the year dropdown, taken from the members themselves
export function filterOptions(members: CohortMember[]): FilterOptions {
  const years = new Set<string>();
  for (const member of members) {
    years.add(String(member.user.year));
  }
  return { years: [...years].sort((a, b) => Number(a) - Number(b)) };
}

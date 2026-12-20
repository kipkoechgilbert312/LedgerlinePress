const SQL_HINTS =
  /relation ["']?(\w+)["']? does not exist|column ["']?(\w+)["']? (?:of relation|does not exist)|duplicate key|violates (?:not-null|foreign key|check|unique) constraint|syntax error at|permission denied for|undefined table|undefined column|42P01|42703|23505|23503|23502|42601|28P01|pg_|postgres|SQLSTATE|failed query|query failed/i;

export function isSqlErrorMessage(message: string, stack = ""): boolean {
  return SQL_HINTS.test(`${message}\n${stack}`);
}

export function locateSqlMigrationFile(message: string, stack = ""): { file: string; line: number | null } {
  return { file: "", line: null };
}

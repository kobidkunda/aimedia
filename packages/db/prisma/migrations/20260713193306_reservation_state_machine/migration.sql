-- Reserve/settle/release state machine (P0-020..P0-028).
-- The previous ACTIVE/CAPTURED statuses are replaced with PENDING/SETTLED so the
-- lifecycle reads reserve -> settle|release|expire with a single balance touch
-- per reservation. Existing rows are mapped to the closest new state:
--   ACTIVE   -> PENDING   (still actionable)
--   CAPTURED -> SETTLED   (already consumed)
--   RELEASED/EXPIRED preserved as-is.
-- Drop the legacy terminal-timestamps constraint first so renaming the
-- underlying enum does not leave the database with references to the old
-- type name (which would otherwise block the column-type conversion).
ALTER TABLE "CreditReservation" DROP CONSTRAINT IF EXISTS "CreditReservation_terminal_timestamps";

ALTER TABLE "CreditReservation" ALTER COLUMN "status" DROP DEFAULT;

ALTER TYPE "ReservationStatus" RENAME TO "_ReservationStatus_old";

CREATE TYPE "ReservationStatus" AS ENUM ('PENDING', 'SETTLED', 'RELEASED', 'EXPIRED');

-- Convert through text to avoid any cross-enum operator comparison.
ALTER TABLE "CreditReservation" ALTER COLUMN "status" TYPE text USING ("status"::text);

ALTER TABLE "CreditReservation" ALTER COLUMN "status" TYPE "ReservationStatus"
  USING (
    CASE "status"
      WHEN 'CAPTURED' THEN 'SETTLED'::"ReservationStatus"
      WHEN 'RELEASED' THEN 'RELEASED'::"ReservationStatus"
      WHEN 'EXPIRED'  THEN 'EXPIRED'::"ReservationStatus"
      ELSE 'PENDING'::"ReservationStatus"
    END
  );

ALTER TABLE "CreditReservation" ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- Re-add the invariant guard against the new enum vocabulary so that
-- settled/released/expired rows still carry their respective timestamps.
ALTER TABLE "CreditReservation" ADD CONSTRAINT "CreditReservation_terminal_timestamps"
  CHECK (
    (((status = 'SETTLED'::"ReservationStatus") AND ("capturedAt" IS NOT NULL) AND ("releasedAt" IS NULL))
     OR ((status = ANY (ARRAY['RELEASED'::"ReservationStatus", 'EXPIRED'::"ReservationStatus"])) AND ("releasedAt" IS NOT NULL) AND ("capturedAt" IS NULL))
     OR ((status = 'PENDING'::"ReservationStatus") AND ("capturedAt" IS NULL) AND ("releasedAt" IS NULL)))
  );

DROP TYPE "_ReservationStatus_old";

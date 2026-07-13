-- Reserve/settle/release state machine (P0-020..P0-028).
-- The previous ACTIVE/CAPTURED statuses are replaced with PENDING/SETTLED so the
-- lifecycle reads reserve -> settle|release|expire with a single balance touch
-- per reservation. Existing rows are mapped to the closest new state:
--   ACTIVE   -> PENDING   (still actionable)
--   CAPTURED -> SETTLED   (already consumed)
--   RELEASED/EXPIRED preserved as-is.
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

DROP TYPE "_ReservationStatus_old";

INSERT INTO "PolicyVersion" ("id", "policyKey", "version", "contentHash", "effectiveAt", "createdAt")
SELECT
  'legacy-consent-' || md5("policyVersion"),
  'legacy-consent',
  "policyVersion",
  md5('legacy-consent:' || "policyVersion"),
  MIN("consentedAt"),
  MIN("consentedAt")
FROM "ConsentRecord"
GROUP BY "policyVersion"
ON CONFLICT ("policyKey", "version") DO NOTHING;

INSERT INTO "PolicyAcceptance" ("id", "policyVersionId", "userId", "acceptedAt", "ipAddress", "userAgent")
SELECT
  "ConsentRecord"."id",
  "PolicyVersion"."id",
  "ConsentRecord"."userId",
  "ConsentRecord"."consentedAt",
  "ConsentRecord"."ipAddress",
  "ConsentRecord"."userAgent"
FROM "ConsentRecord"
JOIN "PolicyVersion"
  ON "PolicyVersion"."policyKey" = 'legacy-consent'
 AND "PolicyVersion"."version" = "ConsentRecord"."policyVersion"
ON CONFLICT ("policyVersionId", "userId") DO NOTHING;

DROP TABLE "ConsentRecord";

from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

hash1 = "$2b$12$Wd6pltmZJ9YCK6BuAhV4du3AVN9Lap67zosM46krJON7i8NEsH6gO"
hash2 = "$2b$12$cV1AsfIFa0SsLsvNVEuk/.dc60nxoPlj4jix.mRIeznddBnHT9KPy"

print("Hash 1 (Wd6...) matches jaya@123:", pwd_context.verify("jaya@123", hash1))
print("Hash 1 matches defaultPassword123:", pwd_context.verify("defaultPassword123", hash1))
print("Hash 2 (cV1...) matches jaya@123:", pwd_context.verify("jaya@123", hash2))
print("Hash 2 matches defaultPassword123:", pwd_context.verify("defaultPassword123", hash2))

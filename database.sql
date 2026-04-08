-- Database Schema for Cloud-Based Employee Activity Logger
-- Environment: Azure SQL Database

-- 1. Create the Employees Table
CREATE TABLE Employees (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(50) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL -- Plain text used for simplistic beginner learning
);

-- 2. Create the ActivityLogs Table
CREATE TABLE ActivityLogs (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId INT NOT NULL,
    Status NVARCHAR(20) NOT NULL,
    Timestamp DATETIME NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (EmployeeId) REFERENCES Employees(Id)
);

-- 3. Insert Initial Mock Data
INSERT INTO Employees (Username, PasswordHash) VALUES 
('admin', 'password123'),
('john_doe', 'demo123'),
('jane_smith', 'demo456');

-- 4. Verify Creation (Optional)
-- SELECT * FROM Employees;
-- SELECT * FROM ActivityLogs;

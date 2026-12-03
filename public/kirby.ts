const students = [
  {
    Name: "Kirby",
    Age: 15,
    Grade: 3.2,
    isActive: false,
  },
  {
    Name: "John",
    Age: 18,
    Grade: 3.5,
    isActive: true,
  },
  {
    Name: "Dan",
    Age: 21,
    Grade: 3.6,
    isActive: true,
  },
  {
    Name: "Josh",
    Age: 16,
    Grade: 3.1,
    isActive: false,
  },
  {
    Name: "Jerry",
    Age: 24,
    Grade: 3.9,
    isActive: true,
  },
];
function getActiveStudents(students: { isActive: boolean; Age: number; Grade: number }[]) {
  return students.filter((student) => student.isActive && student.Age >= 18 && student.Grade >= 3.5);
}

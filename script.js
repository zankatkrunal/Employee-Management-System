$(document).ready(function(){
    //1. Employee Array
    let employees = [];

    try {

        let savedEmployees = JSON.parse(
            localStorage.getItem("employees")
        );

        if(Array.isArray(savedEmployees)){

            employees = savedEmployees;

        }

    } catch(error){

        console.error("LocalStorage Error:", error);

    }
    let editId = null;

    let notificationTimer = null;
    let employeeDataTable = null;

    //2. Reguler Expresson
    const nameRegex = /^[A-Za-z][A-Za-z .'-]{1,}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mobileRegex = /^[6-9]\d{9}$/;

    //3. valid Department
    const departments  = [
        "Development",
        "Design",
        "HR",
        "Marketing",
        "Sales"
    ];

    //Show Error Function
    function showError(input, error, message){
        $(input)
            .removeClass("valid")
            .addClass("invalid");

            $(error).text(message);
    }
    //clear Error function
    function clearError(input, error){
        $(input)
            .removeClass("invalid")
            .addClass("valid");

        $(error).text("");

    }

    //6. validate name
    function validateName(){
        let name = $("#name").val().trim();
        if(!nameRegex.test(name)){
            showError(
                "#name",
                "#nameError",
                "Enter valid name"
            );
            return false;
        }
        clearError("#name", "#nameError");
        return true;
    }

    //7. validate Email
    function validateEmail(){
        let email = $("#email").val().trim();

        if(!emailRegex.test(email)){
            showError(
                "#email",
                "#emailError",
                "Enter valid email"
            );
            return false;
        }

        //Check duplicate email
        let exists = employees.some(function(employee){

            return employee.email.toLowerCase() ===
                email.toLowerCase() &&

                employee.id !== editId;

        });


        if(exists){

            showError(
                "#email",
                "#emailError",
                "Email already exists"
            );

            return false;
        }
        clearError("#email", "#emailError");
        return true;
    }

    // 8. Validate Mobile

    function validateMobile(){
        let mobile = $("#mobile").val().trim();

        if(!mobileRegex.test(mobile)){

            showError(
                "#mobile",
                "#mobileError",
                "Please enter a valid 10 digit mobile number"
            );
            return false;
        }
        
        // Check Duplicate Mobile

        let exists = employees.some(function(employee){
            return employee.mobile === mobile &&
                employee.id !== editId;
        });

        if(exists){
            showError(
                "#mobile",
                "#mobileError",
                "Mobile number already exists"
            );
            return false;
        }
        clearError("#mobile", "#mobileError");
        return true;
    }

    // 9. Validate Department
    function validateDepartment(){
        let department = $("#department").val();
        if(!departments.includes(department)){
            showError(
                "#department",
                "#departmentError",
                "Please select a department"
            );
            return false;
        }
        clearError("#department","#departmentError");
        return true;
    }

    // 10. Validate Designation

    function validateDesignation(){

        let designation = $("#designation").val().trim();
        if(designation.length < 2){
            showError(
                "#designation",
                "#designationError",
                "Please enter a valid designation"
            );
            return false;
        }
        clearError("#designation", "#designationError");
        return true;
    }


    // 11. Validate Salary

    function validateSalary(){
        let salary = Number($("#salary").val());

        if(!Number.isFinite(salary) || salary <= 0){

            showError(
                "#salary",
                "#salaryError",
                "Please enter a valid salary"
            );
            return false;
        }
        clearError("#salary", "#salaryError");
        return true;
    }

    //12. Live Validation

    $("#name").on("input", validateName);
    $("#email").on("input", validateEmail);
    $("#mobile").on("input", validateMobile);
    $("#department").on("change", validateDepartment);
    $("#designation").on("input", validateDesignation);
    $("#salary").on("input", validateSalary);

    //13. Show Notification

    function showMessage(message, type){
        
        //clear previous timer
        clearTimeout(notificationTimer);

        //showNotification
        $("#message")
            .stop(true, true)
            .removeClass("success error-message")
            .addClass(type)
            .text(message)
            .hide()
            .fadeIn(300)

    // Automatically Hide Notification
        notificationTimer = setTimeout(function(){
            $("#message").fadeOut(500);
        }, 3000);
    }

    //Hide notification
    function hideMessage(){
        clearTimeout(notificationTimer);
        notificationTimer = null;

        $("#message")
            .stop(true,true)
            .hide()
            .text("")
            .removeClass("success error-message");

    }

    //14. Clear old Message
    $("#employeeForm").on("input change", function(){
        hideMessage();        
    });

    //Save Employee into local storage
    function saveEmployees(){
        localStorage.setItem(
            "employees", 
            JSON.stringify(employees)
        );
    }

    //Search and Filter Employees
    function getFilteredEmployees(){

        //get search value
        let search = $("#search").val().trim().toLowerCase();

        //Get Selected Department
        let department = $("#filterDepartment").val();

        //Filter Employee

        let filteredEmployees = employees.filter(function(employee){
        let matchesSearch = 
            employee.name.toLowerCase().includes(search) ||
            employee.email.toLowerCase().includes(search) ||
            employee.mobile.includes(search) ||
            employee.designation.toLowerCase().includes(search);

        //department condition
        let matchesDepartment =
            department === "all" ||
            employee.department === department;


        //Check both condition
        return matchesSearch && matchesDepartment;

    });
    return filteredEmployees;
}

    //update Theme
    function updateTheme(){
        if($("body").hasClass("dark-mode")){
            $("#themeBtn").text("Light Mode");
            localStorage.setItem("employeeTheme", "dark");
        }else{
            $("#themeBtn").text("Dark Mode");
            localStorage.setItem("employeeTheme", "light")
        }
    }



    // Update Dashboard
    function updateDashboard(){

        // 1. Total Employees
        let totalEmployees = employees.length;

        // 2. Get All Departments
        let departments = employees.map(function(employee){
            return employee.department;
        });

        // 3. Get Unique Departments
        let uniqueDepartments = new Set(departments);

        // 4. Total Departments
        let totalDepartments = uniqueDepartments.size;

        // 5. Total Salary
        let totalSalary = employees.reduce(function(total, employee){
            return total + employee.salary;
        }, 0);

        // 6. Average Salary
        let averageSalary = totalEmployees > 0
            ? totalSalary / totalEmployees : 0;

        // 7. Update Dashboard Cards
        $("#totalEmployees").text(totalEmployees);
        $("#totalDepartments").text(totalDepartments);
        $("#totalSalary").text(
            "₹" + totalSalary.toLocaleString("en-IN")
        );

        $("#averageSalary").text(
            "₹" + averageSalary.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            })
        );
    }

    //initilize DataTable
    function initializeDataTable(){
        employeeDataTable = $("#employeeTable").DataTable({
            paging: true,
            ordrring: true,
            searching: false,
            info: true,
            lengthChange: true,
            pageLength: 5,
            lengthMenu: [5,10,25,50],
            order: [[0, "asc"]],

            //column seting
            columnDefs: [
                {
                    targets: 7,
                    orderable: false
                }
            ],

            //custome message
            language: {
                emptyTable: "No employees available",

                zeroRecords: "No matching employees found",

                lengthMenu: "Show _MENU_ employees",

                info: "Showing _START_ to _END_ of _TOTAL_ employees",

                infoEmpty: "Showing 0 employees",

            paginate: {
                previous: "Previous",
                next: "Next"
            }
        }
    });
}

    //Dispaly Employs
    function displayEmployees(){

        // Destroy Existing DataTable

        if(employeeDataTable !== null){

            employeeDataTable.destroy();

            employeeDataTable = null;

        }


        // Get Filtered Employees

        let filteredEmployees = getFilteredEmployees();


        // Clear Old Table Data

        $("#employeeList").empty();


        // Hide Old Empty Message

        $("#emptyMessage").hide();


        // Loop Through Employees

        $.each(filteredEmployees, function(index, employee){

            // Create Table Row

            let row = $("<tr>");


            // Create Table Columns
            row.append($("<td>").text(employee.id));
            row.append($("<td>").text(employee.name));
            row.append($("<td>").text(employee.email));
            row.append($("<td>").text(employee.mobile));
            row.append($("<td>").text(employee.department));
            row.append($("<td>").text(employee.designation));

            // Salary Column
            row.append($("<td>")
                    .attr("data-order", employee.salary)
                    .text("₹" + employee.salary.toLocaleString("en-IN"))
            );


            // Create Edit Button
            let editBtn = $("<button>")
                .attr("type", "button")
                .addClass("editBtn")
                .attr("data-id", employee.id)
                .text("Edit");


            // Create Delete Button
            let deleteBtn = $("<button>")
                .attr("type", "button")
                .addClass("deleteBtn")
                .attr("data-id", employee.id)
                .text("Delete");

            // Create Action Column
            let action = $("<td>");
            action.append(editBtn);
            action.append(deleteBtn);

            // Add Action Column Into Row
            row.append(action);

            // Add Row Into Table
            $("#employeeList").append(row);
        });

        // Update Employee Count
        $("#employeeCount").text(
            "Showing " + filteredEmployees.length +
            " of " + employees.length + " Employees"
        );

        // Initialize DataTable
        initializeDataTable();

        // Update Dashboard
        updateDashboard();
    }

    //15. Form submited

    $("#employeeForm").on("submit", function(event){
        event.preventDefault();

        // Validate All Fields
        let nameValid = validateName();
        let emailValid = validateEmail();
        let mobileValid = validateMobile();
        let departmentValid = validateDepartment();
        let designationValid = validateDesignation();
        let salaryValid = validateSalary();

        //Check validation

        if(
            !nameValid ||
            !emailValid ||
            !mobileValid ||
            !departmentValid ||
            !designationValid ||
            !salaryValid 
        ){
            showMessage("Please enter all details correctly", "error-message");
            return;
        }
        // Create Employee Object

        let employee = {
            
            id: editId === null ? Date.now() : editId,
            name: $("#name").val().trim(),
            email: $("#email").val().trim(),
            mobile: $("#mobile").val().trim(),
            department: $("#department").val(),
            designation: $("#designation").val().trim(),
            salary: Number($("#salary").val())

        };

        //success message varible
        let successMessage;

        //check add mode or edit mode
        if(editId === null){
        
        // Add New Employee 
        employees.push(employee);
        successMessage = "Employee Added Successfully";
        }else{

            //update exting employee
            employees = employees.map(function(item){
                if(item.id === editId){
                    return employee;
                }
                return item;
            });

            successMessage = "Employee Update SuccessFully";
        }


        // Save Employees Into LocalStorage
        saveEmployees();

        // Display Employees
        displayEmployees();

        // Display Array In Console data
        console.table(employees);

        // Reset Form
        this.reset();


        // Show Success Message
        showMessage(successMessage, "success");

    });

    //Edit Employee
    $("#employeeList").on("click", ".editBtn", function(){

        //Get employee Id 
        let id = $(this).data("id");

        //find employee
        let employee = employees.find(function(employee){
            return employee.id === id;
        });

        //check employee exist
        if(!employee){
            return;
        }

        //store editing id 
        editId = id;

        //clear previous validation
        $(".error").text("");

        $("#employeeForm input, #employeeForm select")
            .removeClass("valid invalid");

        
        //Hide old notification
        hideMessage();
        
        $("#message")
            .stop(true, true)
            .text("")
            .removeClass("success error-message");

        
        //fill employee details
        $("#name").val(employee.name);
        $("#email").val(employee.email);
        $("#mobile").val(employee.mobile);
        $("#department").val(employee.department);
        $("#designation").val(employee.designation);
        $("#salary").val(employee.salary);
        
        //change form title
        $("#formTitle").text("Edit Employee");


        //change submit button
        $("#submitBtn").text("Update Employee");

        //Show Cancel Button
        $("#cancelBtn").prop("hidden", false);

        //Scroll To Form
        $("#formSection")[0].scrollIntoView({
            behavior: "smooth"
        });
    });

    //Delete Employee
    $("#employeeList").on("click", ".deleteBtn", function(){
        //1. Get Employee Id
        let id = $(this).data("id");

        //2.Delete Confirmation 

        let confirmation = confirm("Are you sure you want to delete this employee?");

        //3. Chek Confirmation 
        if(!confirmation){
            return;
        }
        
        //4. Remove employee from array
        employees = employees.filter(function(employee){
            return employee.id !== id;
        });

        // Reset Form If Editing Employee Is Deleted

        if(editId === id){
            $("#employeeForm")[0].reset();
        }

        //5. update LocalStorage
        saveEmployees();

        //6. update Employee table
        displayEmployees();

        //7. show success Message
        showMessage("Employee Delete successfully!", "success");
    });

    //16. Reset Form
    $("#employeeForm").on("reset", function(){

        //clear validation
        $(".error").text("");


        //Remove validation classes

        $("#employeeForm input, #employeeForm select")
            .removeClass("valid invalid");

        ///hide old notification
        hideMessage();

        //Reset Edit Id
        editId = null;

        //Reset Form Title
        $("#formTitle").text("Add Employee");

        //Reset submit form
        $("#submitBtn").text("Add Employee");

        //Hide Cancel Button
        $("#cancelBtn").prop("hidden", true);

    });

    //cancel Edit
    $("#cancelBtn").on("click", function(){
        $("#employeeForm")[0].reset();
    });

    //Live employee search
    $("#search").on("input", function(){
        displayEmployees();
    });

    //Department Filter 
    $("#filterDepartment").on("change", function(){
        displayEmployees();
    })

    //Dark mode Toggle
    $("#themeBtn").on("click", function(){
        $("body").toggleClass("dark-mode")
        updateTheme();
    });

    //Restore Saved Theme
    let savedThem = localStorage.getItem("employeeTheme");

    if(savedThem === "dark"){
        $("body").addClass("dark-mode");
    }
    updateTheme();

    // Import Employee Data Using AJAX

    $("#importBtn").on("click", function(){

        $.ajax({

            url: "https://jsonplaceholder.typicode.com/users",
            type: "GET",
            dataType: "json",
            timeout: 10000,

            // Before API Request
            beforeSend: function(){
                $("#loading").prop("hidden", false);
                $("#importBtn")
                    .prop("disabled", true)
                    .text("Importing...");
            },

            // API Success
            success: function(data){
                let importedCount = 0;
                const designations = [
                    "Software Developer",
                    "UI Designer",
                    "HR Executive",
                    "Marketing Executive",
                    "Sales Executive"
                ];

                $.each(data, function(index, user){

                    // Generate Employee ID
                    let employeeId = 100000 + user.id;

                    // Check Duplicate Employee
                    let exists = employees.some(function(employee){
                        return employee.id === employeeId ||
                            employee.email.toLowerCase() ===
                            user.email.toLowerCase();
                    });

                    // Add Only New Employee
                    if(!exists){
                        let departmentIndex =
                            index % departments.length;

                        // Create Employee Object
                        let employee = {
                            id: employeeId,
                            name: user.name,
                            email: user.email,
                            mobile: String(9000000000 + user.id),
                            department: departments[departmentIndex],
                            designation: designations[departmentIndex],
                            salary: 25000 + departmentIndex * 5000
                        };

                        // Add Employee Into Array
                        employees.push(employee);
                        importedCount++;
                    }
                });


                // Save Employees
                saveEmployees();

                // Update Employee Table & Dashboard
                displayEmployees();

                // Show Notification
                if(importedCount > 0){
                    showMessage(
                        importedCount + " employees imported successfully!",
                        "success"
                    );
                }else{
                    showMessage("All API employees already exist.","error-message");
                }
            },

            // API Error
            error: function(xhr, status, error){
                console.log("API Error:", error);
                showMessage(
                    "Failed to import employee data. Please try again.",
                    "error-message"
                );
            },

            // Request Completed
            complete: function(){
                $("#loading").prop("hidden", true);
                $("#importBtn")
                    .prop("disabled", false)
                    .text("Import API Data");
            }
        });
    });

    // Initial Display
    displayEmployees();
});
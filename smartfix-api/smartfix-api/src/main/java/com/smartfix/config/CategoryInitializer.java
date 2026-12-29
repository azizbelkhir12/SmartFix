package com.smartfix.config;

import com.smartfix.entity.Category;
import com.smartfix.repository.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class CategoryInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public CategoryInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {

        createCategory(
                "Hardware",
                "Computers, printers and physical equipment"
        );

        createCategory(
                "Software",
                "Applications, installation and software errors"
        );

        createCategory(
                "Network",
                "Internet, Wi-Fi and network connectivity"
        );

        createCategory(
                "Access & Accounts",
                "Login, passwords and access permissions"
        );

        createCategory(
                "Email",
                "Email configuration and messaging issues"
        );

        createCategory(
                "Security",
                "Security incidents and suspicious activity"
        );

        createCategory(
                "Other",
                "Other technical support requests"
        );
    }

    private void createCategory(String name, String description) {

        if (!categoryRepository.existsByName(name)) {

            Category category = new Category();

            category.setName(name);
            category.setDescription(description);

            categoryRepository.save(category);
        }
    }
}

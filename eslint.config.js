/**
 * ESLint Configuration for Super Mario Bros Platformer
 * Ensures code quality and consistency across all modules
 */

export default [
    {
        files: ["**/*.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            globals: {
                // Kaboom.js globals
                kaboom: "readonly",
                add: "readonly",
                get: "readonly",
                rect: "readonly",
                circle: "readonly",
                color: "readonly",
                rgb: "readonly",
                pos: "readonly",
                vec2: "readonly",
                area: "readonly",
                body: "readonly",
                text: "readonly",
                anchor: "readonly",
                lifespan: "readonly",
                onUpdate: "readonly",
                onKeyDown: "readonly",
                onKeyPress: "readonly",
                onKeyRelease: "readonly",
                time: "readonly",
                dt: "readonly",
                width: "readonly",
                height: "readonly",
                setGravity: "readonly",
                setBackground: "readonly",
                destroy: "readonly",
                camPos: "readonly",
                z: "readonly",
                
                // Node.js globals for tests
                console: "readonly",
                
                // Browser globals
                window: "readonly",
                document: "readonly"
            }
        },
        rules: {
            // Code quality rules
            "no-unused-vars": "error",
            "no-undef": "error",
            "no-console": "off", // Allow console for game development
            "prefer-const": "error",
            "no-var": "error",
            
            // Style rules
            "indent": ["error", 4],
            "quotes": ["error", "double"],
            "semi": ["error", "always"],
            "comma-trailing": "off",
            
            // Best practices
            "eqeqeq": "error",
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-new-func": "error",
            
            // ES6+ rules
            "arrow-spacing": "error",
            "prefer-arrow-callback": "error",
            "prefer-template": "error"
        }
    },
    {
        files: ["tests/**/*.js"],
        languageOptions: {
            globals: {
                // Test-specific globals
                TestRunner: "readonly",
                assert: "readonly",
                assertEqual: "readonly"
            }
        },
        rules: {
            // Relax some rules for tests
            "no-console": "off"
        }
    }
];

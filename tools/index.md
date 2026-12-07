# Tools You Will Actually Use at Work

> Hiring managers screen on tools, not course titles. Every tool below is taught inside a SkillKoder program with hands-on project work — this page shows what each one is for, what you will have built by the end, and which course covers it.

Canonical page: https://www.skillkoder.com/tools/

- Analysis and querying — Python, SQL, Excel
- Visualization and BI — Power BI, Tableau
- Machine learning and AI — scikit-learn, TensorFlow, PyTorch, Hugging Face Transformers, ChatGPT and prompt engineering
- Cloud and data engineering — Azure Data Factory, Databricks, Azure Synapse, Azure Data Lake Storage

## Analysis & Querying

### Python

The default language of data work

Python is where most analytics and machine learning work actually happens. You learn it from first principles — variables, control flow, functions — then move straight into pandas and NumPy for cleaning, reshaping and aggregating real datasets.

**What you build:** Cleaning pipelines for messy CSV and Excel exports, exploratory analysis notebooks, and the data preparation layer that every model in the course sits on top of.

Taught in: [Data Analytics](https://www.skillkoder.com/courses/data-analytics-course-online/), [Data Science](https://www.skillkoder.com/courses/data-science-course-online/), [Generative AI](https://www.skillkoder.com/courses/generative-ai/)

### SQL

The one skill every data job interview tests

SQL is the most consistently requested skill in Indian data job descriptions, and the one candidates most often get filtered out on. You cover SELECT through joins, grouping, subqueries, window functions and query performance against MySQL and PostgreSQL.

**What you build:** Analytical queries over multi-table schemas, plus the kind of window-function problems that come up in analyst interview rounds.

Taught in: [Data Analytics](https://www.skillkoder.com/courses/data-analytics-course-online/), [Data Science](https://www.skillkoder.com/courses/data-science-course-online/), [Azure Data Engineering](https://www.skillkoder.com/courses/azure-data-engineering-course-online/)

### Excel

Still the first tool on most analyst desks

Excel is where a lot of real business data still lives, and fluency in it makes you immediately useful on day one of a job. You cover lookups, pivot tables, conditional logic and Power Query for repeatable transformations.

**What you build:** Pivot-driven summary reports and a Power Query workflow that turns a recurring manual clean-up into a one-click refresh.

Taught in: [Data Analytics](https://www.skillkoder.com/courses/data-analytics-course-online/)

## Visualization & BI

### Power BI

The BI tool most Indian employers ask for

Power BI turns a cleaned dataset into something a business audience will actually act on. You cover the data model, relationships, DAX measures and report design — including the layout decisions that separate a dashboard people use from one they ignore.

**What you build:** A multi-page interactive dashboard built on a proper star schema, with DAX measures for the metrics stakeholders ask about.

Taught in: [Data Analytics](https://www.skillkoder.com/courses/data-analytics-course-online/), [Azure Data Engineering](https://www.skillkoder.com/courses/azure-data-engineering-course-online/)

### Tableau

Exploratory visualization, done fast

Tableau is the other BI tool worth having on a CV, and it thinks about data differently to Power BI. You cover calculated fields, level-of-detail expressions, dashboard actions and the chart-choice reasoning that applies in any tool.

**What you build:** A published interactive dashboard with drill-downs, plus a comparison exercise so you can speak to when Tableau beats Power BI and when it does not.

Taught in: [Data Analytics](https://www.skillkoder.com/courses/data-analytics-course-online/)

## Machine Learning & AI

### scikit-learn

Classical machine learning end to end

scikit-learn covers the models that solve most real business problems: regression, classification, clustering and the pipeline and cross-validation machinery around them. This is where you learn to evaluate a model honestly rather than just fit one.

**What you build:** A full modelling workflow — feature engineering, train/test discipline, hyperparameter search and a metric choice you can defend in an interview.

Taught in: [Data Science](https://www.skillkoder.com/courses/data-science-course-online/)

### TensorFlow

Deep learning at production scale

TensorFlow and Keras take you from classical models into neural networks. You cover network architecture, training dynamics, regularisation and how to tell overfitting from a genuine result.

**What you build:** A trained neural network on a real dataset, with the training curves and evaluation you would present to a hiring panel.

Taught in: [Data Science](https://www.skillkoder.com/courses/data-science-course-online/), [Generative AI](https://www.skillkoder.com/courses/generative-ai/)

### PyTorch

The research-to-production AI framework

PyTorch is the framework most current AI work is written in, and its explicit training loop makes what a model is actually doing much easier to see. You cover tensors, autograd, custom modules and fine-tuning pretrained models.

**What you build:** A model fine-tuned on your own data, written with a training loop you understand line by line rather than a black-box fit call.

Taught in: [Data Science](https://www.skillkoder.com/courses/data-science-course-online/), [Generative AI](https://www.skillkoder.com/courses/generative-ai/)

### Hugging Face Transformers

Where modern language models are shipped from

Transformers is the standard library for working with pretrained language models. You cover tokenisation, inference, fine-tuning and the practical trade-offs between using a hosted API and running a model yourself.

**What you build:** An NLP application built on a pretrained model — classification, summarisation or retrieval — packaged so it can be demoed.

Taught in: [Generative AI](https://www.skillkoder.com/courses/generative-ai/)

### ChatGPT & prompt engineering

Building with LLMs, not just using them

Most people can prompt a chatbot. Far fewer can design a prompt that behaves reliably across hundreds of inputs, evaluate whether it is working, and build an application on top of it. That gap is what this part of the course closes.

**What you build:** A working LLM-backed application with structured prompts, an evaluation set to measure quality, and handling for the cases where the model gets it wrong.

Taught in: [Generative AI](https://www.skillkoder.com/courses/generative-ai/)

## Cloud & Data Engineering

### Azure Data Factory

Orchestrating data movement at scale

Data Factory is the pipeline layer of the Azure data stack. You cover linked services, datasets, mapping data flows, triggers and the monitoring and retry behaviour that keeps a pipeline running unattended.

**What you build:** A scheduled ingestion pipeline that pulls from source systems into a data lake, with failure handling and alerting configured.

Taught in: [Azure Data Engineering](https://www.skillkoder.com/courses/azure-data-engineering-course-online/)

### Databricks

Spark for data that outgrows one machine

Databricks is where large-scale transformation happens. You cover Spark fundamentals, notebooks, Delta Lake and the medallion architecture that structures a modern lakehouse.

**What you build:** A bronze-silver-gold transformation flow in Delta Lake, written in PySpark against a dataset too large for pandas.

Taught in: [Azure Data Engineering](https://www.skillkoder.com/courses/azure-data-engineering-course-online/)

### Azure Synapse Analytics

The warehouse layer analysts query

Synapse is where engineered data is made available to the rest of the business. You cover dedicated and serverless SQL pools, distribution strategy and the modelling decisions that determine whether queries return in seconds or minutes.

**What you build:** A dimensional warehouse model served from Synapse and connected to a Power BI report.

Taught in: [Azure Data Engineering](https://www.skillkoder.com/courses/azure-data-engineering-course-online/)

### Azure Data Lake Storage

The storage foundation underneath it all

Data Lake Storage Gen2 is where raw and processed data sits. You cover hierarchical namespaces, partitioning strategy, file formats such as Parquet, and the access control model that governs who can read what.

**What you build:** A partitioned lake layout with sensible file formats and access policies, feeding the pipelines built in Data Factory and Databricks.

Taught in: [Azure Data Engineering](https://www.skillkoder.com/courses/azure-data-engineering-course-online/)

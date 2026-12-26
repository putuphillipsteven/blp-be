import { Product_Category } from '../../drivers/database/prisma';

export interface ProductCategoryDTO extends Product_Category {
	subcategories?: ProductCategoryDTO[];
}

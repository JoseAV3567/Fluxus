from rest_framework.pagination import (
    LimitOffsetPagination,
    PageNumberPagination,
)
from rest_framework.response import Response

class CustomPageNumberPagination(PageNumberPagination):
    page_size_query_param = "page_size"
    page_query_param = "page"
    max_page_size = 100
    page_size = 10

    # AGREGAMOS ESTE MÉTODO:
    def paginate_queryset(self, queryset, request, view=None):
        # Si el frontend pide 'nopaged=true', apagamos la paginación
        if request.query_params.get('nopaged') == 'true':
            return None
        
        # De lo contrario, que siga con su flujo normal paginado
        return super().paginate_queryset(queryset, request, view)

    def get_paginated_response(self, data):
        return Response(
            {
                "pagination": {
                    "next_page": self.get_next_link(),
                    "previous_page": self.get_previous_link(),
                    "count": self.page.paginator.count,
                    "current_page": self.page.number,
                    "end_page": self.page.paginator.num_pages,
                },
                "data": data,
            }
        )


class CustomLimitOffsetPagination(LimitOffsetPagination):
    def get_paginated_response(self, data):
        return Response(
            {
                "links": {
                    "next": self.get_next_link(),
                    "previous": self.get_previous_link(),
                },
                "count": self.count,
                "data": data["data"],
            }
        )
